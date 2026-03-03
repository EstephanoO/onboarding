import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import {
  createUser,
  findUserByEmail,
  findUserByIdentifier,
  findUserByPhone,
  findWorkerClient,
} from "@/src/db/queries/users";
import { hashPassword, verifyPassword } from "@/src/db/password";
import { getPool } from "@/src/db/sql";

const LoginSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("login"),
    identifier: z.string().min(1),
    password: z.string().min(6),
  }),
  z.object({
    mode: z.literal("register"),
    email: z.string().email(),
    phone: z.string().min(6),
    password: z.string().min(6),
    role: z.enum(["cliente", "worker"]).optional(),
    clientId: z.string().optional(),
  }),
]);

const AUTH_SECRET = process.env.AUTH_SECRET ?? "";
const ADMIN_EMAIL = "admin@goberna.com";
const ADMIN_PASSWORD = "admin123";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Payload invalido" }, { status: 400 });
  }

  if (!AUTH_SECRET) {
    return NextResponse.json(
      { error: "AUTH_SECRET no configurado" },
      { status: 500 },
    );
  }

  if (parsed.data.mode === "register") {
    const { email, phone, password, role, clientId } = parsed.data;
    const resolvedRole = email === ADMIN_EMAIL ? "admin" : role ?? "cliente";
    if (email === ADMIN_EMAIL) {
      return NextResponse.json(
        {
          error: "El correo ya existe",
          fieldErrors: { email: "El correo ya existe." },
        },
        { status: 409 },
      );
    }
    const [existingEmail, existingPhone] = await Promise.all([
      findUserByEmail(email),
      findUserByPhone(phone),
    ]);
    if (existingEmail || existingPhone) {
      return NextResponse.json(
        {
          error: "Usuario ya existe",
          fieldErrors: {
            ...(existingEmail ? { email: "El correo ya existe." } : {}),
            ...(existingPhone ? { phone: "El telefono ya existe." } : {}),
          },
        },
        { status: 409 },
      );
    }
    const hashed = hashPassword(password);
    const user = await createUser(email, hashed, phone);
    if (resolvedRole === "worker") {
      if (!clientId) {
        return NextResponse.json(
          {
            error: "Selecciona un cliente",
            fieldErrors: { clientId: "Selecciona un cliente." },
          },
          { status: 400 },
        );
      }
      const pool = getPool();
      const clientResult = await pool.query<{ id: string }>(
        "SELECT id FROM clients WHERE id = $1 LIMIT 1",
        [clientId],
      );
      if (!clientResult.rowCount) {
        return NextResponse.json(
          {
            error: "Cliente invalido",
            fieldErrors: { clientId: "Cliente invalido." },
          },
          { status: 400 },
        );
      }
      await pool.query(
        "INSERT INTO client_workers (id, client_id, user_id, role) VALUES ($1, $2, $3, $4)",
        [crypto.randomUUID(), clientId, user.id, "member"],
      );
    }
    const token = crypto
      .createHmac("sha256", AUTH_SECRET)
      .update(`${user.id}:${user.email}`)
      .digest("hex");
    return NextResponse.json({
      userId: user.id,
      email: user.email,
      role: resolvedRole,
      token,
      createdAt: user.created_at,
    });
  }

  const { identifier, password } = parsed.data;
  const existing = await findUserByIdentifier(identifier);
  if (!existing) {
    if (identifier === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const adminUser = await createUser(
        ADMIN_EMAIL,
        hashPassword(password),
        null,
      );
      const token = crypto
        .createHmac("sha256", AUTH_SECRET)
        .update(`${adminUser.id}:${adminUser.email}`)
        .digest("hex");
      return NextResponse.json({
        userId: adminUser.id,
        email: adminUser.email,
        role: "admin",
        token,
        createdAt: adminUser.created_at,
      });
    }
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  }

  if (!existing.password_hash) {
    return NextResponse.json({ error: "Credenciales invalidas" }, { status: 401 });
  }

  const valid = verifyPassword(password, existing.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "Credenciales invalidas" }, { status: 401 });
  }

  if (existing.email === ADMIN_EMAIL && password !== ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Credenciales invalidas" },
      { status: 401 },
    );
  }

  let resolvedRole: "admin" | "cliente" | "worker" =
    existing.email === ADMIN_EMAIL ? "admin" : "cliente";
  if (resolvedRole === "cliente") {
    const workerClient = await findWorkerClient(existing.id);
    if (workerClient) {
      resolvedRole = "worker";
    }
  }
  const token = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(`${existing.id}:${existing.email}`)
    .digest("hex");

  return NextResponse.json({
    userId: existing.id,
    email: existing.email,
    role: resolvedRole,
    token,
    createdAt: existing.created_at,
  });
}

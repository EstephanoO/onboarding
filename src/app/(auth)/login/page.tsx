"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authStorage } from "@/src/auth/storage";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<
      Record<"identifier" | "email" | "phone" | "password" | "clientId" | "form", string>
    >
  >({});
  const [registerRole, setRegisterRole] = useState<"cliente" | "worker">("cliente");
  const [clients, setClients] = useState<Array<{ id: string; firstName: string; lastName: string }>>(
    [],
  );
  const [clientId, setClientId] = useState("");

  const router = useRouter();

  useEffect(() => {
    if (mode !== "register") return;
    void fetch("/api/admin/clients")
      .then((response) => response.json())
      .then((data: { clients?: Array<{ id: string; firstName: string; lastName: string }> }) => {
        setClients(data.clients ?? []);
        if (!clientId && data.clients?.[0]?.id) {
          setClientId(data.clients[0].id);
        }
      })
      .catch(() => setClients([]));
  }, [mode, clientId]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setFieldErrors({});
    const nextErrors: Partial<
      Record<"identifier" | "email" | "phone" | "password" | "clientId", string>
    > = {};

    if (password.trim().length < 6) {
      nextErrors.password = "La clave debe tener al menos 6 caracteres.";
    }

    if (mode === "register") {
      if (!identifier.trim()) nextErrors.email = "Ingresa un correo valido.";
      if (!phone.trim()) nextErrors.phone = "Ingresa un telefono valido.";
      if (registerRole === "worker" && !clientId) {
        nextErrors.clientId = "Selecciona un cliente.";
      }
    } else if (!identifier.trim()) {
      nextErrors.identifier = "Ingresa tu correo o telefono.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    router.prefetch("/onboarding");

    try {
      const payload =
        mode === "login"
          ? { identifier, password, mode }
          : {
              email: identifier,
              phone,
              password,
              mode,
              role: registerRole,
              clientId: registerRole === "worker" ? clientId : undefined,
            };

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        if (payload?.fieldErrors) {
          setFieldErrors((current) => ({ ...current, ...payload.fieldErrors }));
        }
        setFieldErrors((current) => ({
          ...current,
          form: payload?.error ?? "No se pudo completar la solicitud.",
        }));
        setIsSubmitting(false);
        return;
      }

      const session = await response.json();
      authStorage.save({
        userId: session.userId,
        email: session.email,
        role: session.role,
        token: session.token,
        createdAt: session.createdAt,
      });

      if (session.role === "admin") {
        router.push("/dashboard/admin");
        return;
      }
      if (session.role === "worker") {
        router.push("/dashboard/worker");
        return;
      }

      const onboardingResponse = await fetch(
        `/api/onboarding?userId=${session.userId}`,
      );
      if (!onboardingResponse.ok) {
        router.push("/onboarding");
        return;
      }

      const onboardingData = await onboardingResponse.json();
      if (!onboardingData.profile) {
        router.push("/onboarding");
        return;
      }

      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      setFieldErrors((current) => ({
        ...current,
        form: "Ocurrió un error al conectar. Intenta nuevamente.",
      }));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl border border-border/80 bg-card/40 p-6"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Acceso
          </p>
          <h1 className="text-3xl font-semibold text-foreground">
            {mode === "login" ? "Ingresar" : "Crear cuenta"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Crea tu cuenta o ingresa para continuar.
          </p>
        </div>

        {fieldErrors.form && (
          <div className="rounded-xl border border-accent-amber/40 bg-accent-amber/10 px-3 py-2 text-xs text-accent-amber">
            {fieldErrors.form}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="login-identifier" className="text-sm text-foreground/70">
            {mode === "login" ? "Correo o teléfono" : "Correo"}
          </label>
          <input
            id="login-identifier"
            type={mode === "login" ? "text" : "email"}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            disabled={isSubmitting}
            required
            className="w-full rounded-xl border border-border/80 bg-card/40 px-3 py-2 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          />
          {mode === "login" && fieldErrors.identifier && (
            <p className="text-xs text-accent-amber">{fieldErrors.identifier}</p>
          )}
          {mode === "register" && fieldErrors.email && (
            <p className="text-xs text-accent-amber">{fieldErrors.email}</p>
          )}
        </div>

        {mode === "register" && (
          <div className="space-y-2">
            <label htmlFor="login-phone" className="text-sm text-foreground/70">
              Teléfono
            </label>
            <input
              id="login-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={isSubmitting}
              required
              className="w-full rounded-xl border border-border/80 bg-card/40 px-3 py-2 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
            />
            {fieldErrors.phone && (
              <p className="text-xs text-accent-amber">{fieldErrors.phone}</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="login-password" className="text-sm text-foreground/70">
            Clave
          </label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-border/80 bg-card/40 px-3 py-2 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          />
          {fieldErrors.password && (
            <p className="text-xs text-accent-amber">{fieldErrors.password}</p>
          )}
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm text-foreground/70">Modo</legend>
          <div className="flex gap-2">
            {(["register", "login"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMode(item);
                  setFieldErrors({});
                }}
                aria-pressed={mode === item}
                disabled={isSubmitting}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60 ${
                  mode === item
                    ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                    : "border-border/80 bg-card/30 text-foreground/70"
                }`}
              >
                {item === "register" ? "Crear cuenta" : "Ingresar"}
              </button>
            ))}
          </div>
        </fieldset>

        {mode === "register" && (
          <fieldset className="space-y-2">
            <legend className="text-sm text-foreground/70">Tipo de cuenta</legend>
            <div className="flex gap-2">
              {(["cliente", "worker"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRegisterRole(item)}
                  aria-pressed={registerRole === item}
                  disabled={isSubmitting}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60 ${
                    registerRole === item
                      ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                      : "border-border/80 bg-card/30 text-foreground/70"
                  }`}
                >
                  {item === "cliente" ? "Cliente" : "Trabajador"}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {mode === "register" && registerRole === "worker" && (
          <div className="space-y-2">
            <label htmlFor="login-client" className="text-sm text-foreground/70">
              Cliente asignado
            </label>
            <select
              id="login-client"
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-border/80 bg-card/40 px-3 py-2 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              {clients.length === 0 ? (
                <option value="">Sin clientes</option>
              ) : null}
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.firstName} {client.lastName}
                </option>
              ))}
            </select>
            {fieldErrors.clientId && (
              <p className="text-xs text-accent-amber">{fieldErrors.clientId}</p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
              <span>{mode === "login" ? "Entrando" : "Registrando"}</span>
            </>
          ) : (
            <span>{mode === "login" ? "Entrar" : "Registrar"}</span>
          )}
        </button>

        <p className="text-xs text-center text-muted-foreground">
          Admin: admin@goberna.com · admin123
        </p>
      </form>
    </div>
  );
}

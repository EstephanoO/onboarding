import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@/src/db/schema";
import { getPool } from "@/src/db/sql";

export const db = drizzle(getPool(), { schema });

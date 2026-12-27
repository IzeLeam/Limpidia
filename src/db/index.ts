import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./auth-schema";

const globalForPg = globalThis as unknown as { pool?: Pool };
const pool = (globalForPg.pool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
}));

export const db = drizzle(pool, { schema });

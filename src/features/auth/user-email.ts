import { eq } from "drizzle-orm";

import { db } from "@/db";
import { user } from "@/db/auth-schema";

/** The address of an existing account, read from the database: the request only carries the user's id. */
export async function getUserEmail(userId: string) {
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId));
  return email;
}

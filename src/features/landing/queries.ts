import { eq } from "drizzle-orm";

import { db } from "@/db";
import { purchase } from "@/db/app-schema";
import { user } from "@/db/auth-schema";
import { CURRENT_SEASON } from "@/features/billing/season";

import { roundDownForDisplay } from "./round-down";

export type Headcount = { count: number; label: string };

/** Real headcounts, rounded down, each hidden below 10. Without the database, the home page does without them. */
export async function getHeadcounts(): Promise<Headcount[]> {
  try {
    const [members, customers] = await Promise.all([
      db.$count(user),
      db.$count(purchase, eq(purchase.season, CURRENT_SEASON)),
    ]);
    return [
      { count: roundDownForDisplay(members), label: "inscrits" },
      { count: roundDownForDisplay(customers), label: "clients cette saison" },
    ].filter(({ count }) => count > 0);
  } catch {
    return [];
  }
}

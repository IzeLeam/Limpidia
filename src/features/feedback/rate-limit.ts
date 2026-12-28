const MAX_PER_HOUR = 5;
const HOUR_MS = 3_600_000;

// shortcut: counted in memory, reset on restart; move it to the database if there is ever more than one server
const sentAt = new Map<string, number[]>();

/** Counts one more message for this member. False: too many in the last hour. */
export function takeFeedbackSlot(userId: string, now = Date.now()) {
  const recent = (sentAt.get(userId) ?? []).filter((time) => time > now - HOUR_MS);
  if (recent.length >= MAX_PER_HOUR) return false;
  sentAt.set(userId, [...recent, now]);
  return true;
}

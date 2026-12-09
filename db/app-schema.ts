// Your project's tables go here. db/schema.ts belongs to the template: `npm run auth:schema`
// regenerates it. Tie rows to a user with a cascade so account deletion removes them:
//   import { user } from "./schema";
//   userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
export {};

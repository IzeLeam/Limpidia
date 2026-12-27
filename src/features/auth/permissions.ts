import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

// Explicit roles for Better Auth's admin plugin (server and client). The plugin's default
// admin can impersonate users and set their password or email, i.e. read their data; the
// /admin page only lists users, changes roles and deletes accounts, so that is all it gets.
// Add a permission here only when a screen needs it.
export const ac = createAccessControl(defaultStatements);

export const adminRole = ac.newRole({
  user: ["list", "set-role", "delete"],
  session: [],
});

export const userRole = ac.newRole({ user: [], session: [] });

export const roles = { admin: adminRole, user: userRole };

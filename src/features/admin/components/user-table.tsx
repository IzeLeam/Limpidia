import { roleName } from "@/features/auth/permissions";

import { AdminUserActions } from "./admin-user-actions";

type User = { id: string; email: string; role?: string | null };

export function UserTable({ users, currentUserId }: { users: User[]; currentUserId: string }) {
  return (
    <div className="overflow-x-auto border-t border-rule">
      <table className="w-full text-left text-[15px]">
        <thead>
          <tr className="border-b border-rule text-muted">
            <th className="py-3 pr-6 font-medium">Adresse e-mail</th>
            <th className="py-3 pr-6 font-medium">Rôle</th>
            <th className="py-3 text-right font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map(({ id, email, role }) => (
            <tr key={id}>
              <td className="py-3 pr-6">{email}</td>
              <td className="py-3 pr-6 text-muted">{roleName(role).toLowerCase()}</td>
              <td className="py-3">
                <AdminUserActions userId={id} role={role ?? "user"} isSelf={id === currentUserId} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

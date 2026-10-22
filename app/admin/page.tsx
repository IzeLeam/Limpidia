import { headers } from "next/headers";
import { requireSession } from "@/lib/session";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { AdminUserActions } from "@/components/admin-user-actions";

export default async function Admin() {
  const { user } = await requireSession("admin");
  const { users } = await auth.api.listUsers({
    headers: await headers(),
    query: { limit: 50 },
  });
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <div className="card mt-10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-3">{u.email}</td>
                  <td className="px-6 py-3 text-muted">{u.role ?? "user"}</td>
                  <td className="px-6 py-3">
                    <AdminUserActions userId={u.id} role={u.role ?? "user"} isSelf={u.id === user.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}

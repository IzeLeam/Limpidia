import Link from "next/link";
import { headers } from "next/headers";
import { requireSession } from "@/lib/session";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { AdminUserActions } from "@/components/admin-user-actions";

const PAGE_SIZE = 50;

export const metadata = { title: "Users" };

export default async function Admin({ searchParams }: PageProps<"/admin">) {
  const { user } = await requireSession("admin");
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { users, total } = await auth.api.listUsers({
    headers: await headers(),
    query: {
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      sortBy: "createdAt",
      sortDirection: "asc",
    },
  });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <p className="mt-2 text-sm text-muted">{total} total</p>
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
        {pages > 1 && (
          <nav className="mt-6 flex items-center justify-between text-sm">
            {page > 1 ? (
              <Link href={`/admin?page=${page - 1}`} className="btn h-8 px-3">Previous</Link>
            ) : <span />}
            <span className="text-muted">Page {page} of {pages}</span>
            {page < pages ? (
              <Link href={`/admin?page=${page + 1}`} className="btn h-8 px-3">Next</Link>
            ) : <span />}
          </nav>
        )}
      </main>
    </>
  );
}

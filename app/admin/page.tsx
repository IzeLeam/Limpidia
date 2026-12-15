import Link from "next/link";
import { headers } from "next/headers";
import { requireSession } from "@/lib/session";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { AdminUserActions } from "@/components/admin-user-actions";

const PAGE_SIZE = 50;

export const metadata = { title: "Utilisateurs" };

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
      <main className="cadre flex-1 pt-6 pb-24">
        <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Utilisateurs</h1>
        <p className="mt-3 text-[15px] text-muted">{total} compte{total > 1 ? "s" : ""}. Les nouvelles adresses s&apos;invitent dans la variable SIGNUP_ALLOWED_EMAILS du serveur.</p>
        <div className="mt-10 overflow-x-auto border-t border-rule">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-rule text-muted">
                <th className="py-3 pr-6 font-medium">Adresse e-mail</th>
                <th className="py-3 pr-6 font-medium">Rôle</th>
                <th className="py-3 text-right font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-6">{u.email}</td>
                  <td className="py-3 pr-6 text-muted">{u.role === "admin" ? "administrateur" : "membre"}</td>
                  <td className="py-3">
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
              <Link href={`/admin?page=${page - 1}`} className="btn h-8 px-3">Précédente</Link>
            ) : <span />}
            <span className="text-muted">Page {page} sur {pages}</span>
            {page < pages ? (
              <Link href={`/admin?page=${page + 1}`} className="btn h-8 px-3">Suivante</Link>
            ) : <span />}
          </nav>
        )}
      </main>
    </>
  );
}

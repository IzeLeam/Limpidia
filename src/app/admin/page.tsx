import { headers } from "next/headers";

import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/features/admin/components/pagination";
import { UserTable } from "@/features/admin/components/user-table";
import { auth } from "@/features/auth/auth";
import { requireSession } from "@/features/auth/session";
import { SiteHeader } from "@/features/navigation/components/site-header";

const PAGE_SIZE = 50;

export const metadata = { title: "Utilisateurs", robots: { index: false } };

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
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
  return (
    <>
      <SiteHeader user={user} />
      <main className="page-container flex-1 pt-6 pb-24">
        <PageHeader
          title="Utilisateurs"
          text={`${total} compte${total > 1 ? "s" : ""}. Qui peut s’inscrire se règle dans la variable SIGNUP_ALLOWED_EMAILS du serveur.`}
        />
        <UserTable users={users} currentUserId={user.id} />
        <Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} />
      </main>
    </>
  );
}

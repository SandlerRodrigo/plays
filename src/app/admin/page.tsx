import { Suspense } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "./actions";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-neutral-400">Carregando...</p>}>
      <PageBody />
    </Suspense>
  );
}

async function PageBody() {
  await requireAdmin();
  const tenants = await db.tenant.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-neutral-900">Organizadores</h1>
        <form action={logout}>
          <button className="text-sm text-neutral-500 underline">Sair</button>
        </form>
      </div>
      <ul className="space-y-2">
        {tenants.map((t) => (
          <li key={t.id}>
            <Link
              href={`/admin/${t.slug}`}
              className="block rounded-lg border border-neutral-200 px-4 py-3 hover:bg-neutral-50"
            >
              {t.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

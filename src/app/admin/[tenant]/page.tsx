import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { createPlay } from "../actions";
import { CourtsEditor } from "@/components/CourtsEditor";
import { toTimeInput } from "@/lib/time";

export default function Page({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-neutral-400">Carregando...</p>}>
      <PageBody paramsPromise={params} />
    </Suspense>
  );
}

const inputClass = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm";

async function PageBody({
  paramsPromise,
}: {
  paramsPromise: Promise<{ tenant: string }>;
}) {
  await requireAdmin();
  const { tenant: tenantSlug } = await paramsPromise;

  const tenant = await db.tenant.findUnique({
    where: { slug: tenantSlug },
    include: {
      plays: {
        orderBy: { createdAt: "desc" },
        include: {
          participants: { where: { status: { not: "CANCELED" } } },
          courts: { orderBy: { order: "asc" } },
        },
      },
    },
  });
  if (!tenant) notFound();

  const last = tenant.plays[0];
  const lastCourts = last?.courts ?? [];
  const defaultStart = toTimeInput(
    lastCourts.length > 0 ? Math.min(...lastCourts.map((c) => c.availableFrom)) : 15 * 60
  );
  const initialCourts =
    lastCourts.length > 0
      ? lastCourts.map((c) => ({ name: c.name, start: toTimeInput(c.availableFrom) }))
      : [1, 2, 3].map((n) => ({ name: `Quadra ${n}`, start: defaultStart }));

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-6">
      <Link href="/admin" className="inline-block py-1 text-sm text-neutral-500 underline">
        ← Organizadores
      </Link>
      <h1 className="mb-6 mt-2 text-xl font-bold text-neutral-900">{tenant.name}</h1>

      <section className="mb-10 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
        <h2 className="mb-3 font-semibold text-neutral-900">Novo play</h2>
        {last && (
          <p className="mb-3 text-xs text-neutral-500">
            Preenchido com as configurações do último play.
          </p>
        )}
        <form action={createPlay} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input type="hidden" name="tenantSlug" value={tenant.slug} />

          <label className="space-y-1 text-sm sm:col-span-2">
            <span className="font-medium text-neutral-700">Título</span>
            <input name="title" required placeholder="Play de sexta (25/12)" className={inputClass} />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-neutral-700">Vagas</span>
            <input name="capacity" type="number" min={1} required defaultValue={last?.capacity ?? 35} className={inputClass} />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-neutral-700">Termina às</span>
            <input name="endTime" type="time" step={900} required defaultValue={toTimeInput(last?.endTime ?? 22 * 60)} className={inputClass} />
          </label>

          <CourtsEditor
            initialDefault={defaultStart}
            initialCourts={initialCourts}
          />
          <label className="space-y-1 text-sm">
            <span className="font-medium text-neutral-700">Preço por pessoa (R$)</span>
            <input
              name="price"
              inputMode="decimal"
              defaultValue={last?.pricePerPerson != null ? (last.pricePerPerson / 100).toFixed(2) : ""}
              className={inputClass}
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-neutral-700">Grupo do WhatsApp</span>
            <input name="whatsappGroup" defaultValue={last?.whatsappGroup ?? ""} className={inputClass} />
          </label>

          <button
            type="submit"
            className="mt-2 rounded-xl bg-emerald-600 py-3.5 text-base font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 sm:col-span-2"
          >
            Criar play
          </button>
        </form>
      </section>

      <h2 className="mb-3 font-semibold text-neutral-900">Plays</h2>
      {tenant.plays.length === 0 && (
        <p className="text-sm text-neutral-400">Nenhum play criado ainda.</p>
      )}
      <ul className="space-y-2">
        {tenant.plays.map((p) => {
          const confirmed = p.participants.filter((x) => x.status === "CONFIRMED").length;
          const waiting = p.participants.filter((x) => x.status === "WAITLIST").length;
          return (
            <li key={p.id}>
              <Link
                href={`/admin/${tenant.slug}/${p.slug}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 px-4 py-4 hover:bg-neutral-50 active:bg-neutral-100"
              >
                <span className="font-medium text-neutral-900">{p.title}</span>
                <span className="text-sm text-neutral-500">
                  {confirmed}/{p.capacity}
                  {waiting > 0 && ` · ${waiting} na espera`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

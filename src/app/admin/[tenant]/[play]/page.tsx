import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { arrivalTimeOptions, getPlayBySlug, getPlayState } from "@/lib/plays";
import { formatListMessage } from "@/lib/whatsapp-poster";
import { addParticipantsAsAdmin, removeParticipant } from "../../actions";
import { courtsSummary } from "@/lib/time";
import { CopyButton } from "@/components/CopyButton";
import { AdminAddForm } from "@/components/AdminAddForm";

export default function Page({
  params,
}: {
  params: Promise<{ tenant: string; play: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-neutral-400">Carregando...</p>}>
      <PageBody paramsPromise={params} />
    </Suspense>
  );
}

async function PageBody({
  paramsPromise,
}: {
  paramsPromise: Promise<{ tenant: string; play: string }>;
}) {
  await requireAdmin();
  const { tenant: tenantSlug, play: playSlug } = await paramsPromise;

  const play = await getPlayBySlug(tenantSlug, playSlug);
  if (!play) notFound();

  const state = await getPlayState(play.id);
  const publicPath = `/t/${tenantSlug}/${playSlug}`;

  function Row({ p, n }: { p: (typeof state.confirmed)[number]; n: number }) {
    return (
      <li className="flex items-center justify-between gap-3 border-b border-neutral-100 py-1 text-[15px] last:border-0">
        <span>
          <span className="mr-2 text-neutral-400">{n}.</span>
          {p.name} <span className="text-neutral-400">{p.arrivalTime}</span>
        </span>
        <form action={removeParticipant}>
          <input type="hidden" name="tenantSlug" value={tenantSlug} />
          <input type="hidden" name="playSlug" value={playSlug} />
          <input type="hidden" name="participantId" value={p.id} />
          <button className="rounded-lg px-3 py-2.5 text-sm text-red-600 active:bg-red-50">Remover</button>
        </form>
      </li>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-6">
      <Link href={`/admin/${tenantSlug}`} className="inline-block py-1 text-sm text-neutral-500 underline">
        ← {play.tenant.name}
      </Link>
      <h1 className="mt-2 text-xl font-bold text-neutral-900">{play.title}</h1>
      <p className="text-sm text-neutral-500">
        {state.confirmed.length}/{play.capacity} confirmados · {state.waitlist.length} na espera
      </p>
      <ul className="text-sm text-neutral-500">
        {courtsSummary(play.courts, play.endTime).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm">
        <p className="font-medium text-emerald-900">Link pro grupo</p>
        <p className="mt-1 break-all font-mono text-xs text-emerald-800">{publicPath}</p>
        <div className="mt-3 flex gap-2">
          <CopyButton
            path={publicPath}
            label="Copiar link"
            className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white active:bg-emerald-700"
          />
          <Link
            href={publicPath}
            className="flex-1 rounded-lg border border-emerald-300 py-2.5 text-center text-sm font-medium text-emerald-700 active:bg-emerald-100"
          >
            Abrir página
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <AdminAddForm
          action={addParticipantsAsAdmin}
          hidden={{ tenantSlug, playSlug, playId: play.id }}
          times={arrivalTimeOptions(play)}
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-2 font-semibold text-neutral-900">Confirmados</h2>
        {state.confirmed.length === 0 ? (
          <p className="text-sm text-neutral-400">Ninguém ainda.</p>
        ) : (
          <ol>{state.confirmed.map((p, i) => <Row key={p.id} p={p} n={i + 1} />)}</ol>
        )}
      </section>

      {state.waitlist.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-semibold text-amber-700">Lista de espera</h2>
          <ol>{state.waitlist.map((p, i) => <Row key={p.id} p={p} n={i + 1} />)}</ol>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-neutral-900">Mensagem que vai pro grupo</h2>
          <CopyButton
            text={formatListMessage(state)}
            label="Copiar"
            className="rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 active:bg-emerald-50"
          />
        </div>
        <pre className="whitespace-pre-wrap rounded-lg bg-neutral-100 p-3 text-xs text-neutral-800">
          {formatListMessage(state)}
        </pre>
      </section>
    </div>
  );
}

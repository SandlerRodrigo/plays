import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getSubmission, getPlayBySlug, getPlayState } from "@/lib/plays";
import { cancelParticipantAction } from "../../actions";
import { CopyButton } from "@/components/CopyButton";

export default function Page({
  params,
}: {
  params: Promise<{ tenant: string; play: string; token: string }>;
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
  paramsPromise: Promise<{ tenant: string; play: string; token: string }>;
}) {
  const { tenant: tenantSlug, play: playSlug, token } = await paramsPromise;

  const play = await getPlayBySlug(tenantSlug, playSlug);
  if (!play) notFound();

  const submission = await getSubmission(token);
  if (!submission) notFound();

  const state = await getPlayState(play.id);

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-10 pt-6 sm:pt-10">
      <header className="mb-6">
        <p className="text-sm font-medium text-emerald-700">{play.tenant.name}</p>
        <h1 className="text-2xl font-bold text-neutral-900">{play.title}</h1>
        <p className="mt-1 text-sm text-neutral-500">Sua entrada</p>
      </header>

      <ul className="space-y-3">
        {submission.participants.map((p) => {
          const position =
            p.status === "CONFIRMED"
              ? state.confirmed.findIndex((c) => c.id === p.id)
              : state.waitlist.findIndex((c) => c.id === p.id);

          return (
            <li
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-4"
            >
              <div>
                <p className="text-[15px] font-medium text-neutral-900">{p.name}</p>
                <p className="text-xs text-neutral-500">Chega {p.arrivalTime}</p>
                <p className="text-xs">
                  {p.status === "CANCELED" && (
                    <span className="text-neutral-400">Removido</span>
                  )}
                  {p.status === "CONFIRMED" && (
                    <span className="font-medium text-emerald-600">
                      Confirmado{position != null && position >= 0 ? ` · #${position + 1}` : ""}
                    </span>
                  )}
                  {p.status === "WAITLIST" && (
                    <span className="font-medium text-amber-600">
                      Lista de espera{position != null && position >= 0 ? ` · #${position + 1}` : ""}
                    </span>
                  )}
                </p>
              </div>
              {p.status !== "CANCELED" && (
                <form action={cancelParticipantAction}>
                  <input type="hidden" name="tenantSlug" value={tenantSlug} />
                  <input type="hidden" name="playSlug" value={playSlug} />
                  <input type="hidden" name="token" value={token} />
                  <input type="hidden" name="participantId" value={p.id} />
                  <button
                    type="submit"
                    className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 active:bg-red-100"
                  >
                    Sair
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-6 rounded-xl bg-emerald-50 p-4">
        <p className="text-sm text-emerald-900">
          Guarde este link: é por ele que você sai da lista depois.
        </p>
        <CopyButton
          path={`/t/${tenantSlug}/${playSlug}/entry/${token}`}
          label="Copiar meu link"
          className="mt-3 w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white active:bg-emerald-700"
        />
      </div>

      <Link
        href={`/t/${tenantSlug}/${playSlug}`}
        className="mt-6 block py-2 text-center text-sm text-emerald-700 underline"
      >
        Ver lista completa
      </Link>
    </div>
  );
}

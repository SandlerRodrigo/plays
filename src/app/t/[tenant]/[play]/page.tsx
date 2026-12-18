import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { arrivalTimeOptions, getPlayBySlug, getPlayState } from "@/lib/plays";
import { NameChipsInput } from "@/components/NameChipsInput";
import { LiveRefresher } from "@/components/LiveRefresher";
import { ArrivalTimePicker } from "@/components/ArrivalTimePicker";
import { signUp } from "./actions";
import { courtsSummary } from "@/lib/time";

const PROFILE_COOKIE = "plays_profile";

export default function Page({
  params,
}: {
  params: Promise<{ tenant: string; play: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageBody paramsPromise={params} />
    </Suspense>
  );
}

async function PageBody({
  paramsPromise,
}: {
  paramsPromise: Promise<{ tenant: string; play: string }>;
}) {
  const { tenant: tenantSlug, play: playSlug } = await paramsPromise;

  const play = await getPlayBySlug(tenantSlug, playSlug);
  if (!play) notFound();

  const state = await getPlayState(play.id);
  const times = arrivalTimeOptions(play);

  const cookieStore = await cookies();
  const profileRaw = cookieStore.get(PROFILE_COOKIE)?.value;
  let profile: { name: string; guests: string[] } | null = null;
  if (profileRaw) {
    try {
      profile = JSON.parse(profileRaw);
    } catch {
      profile = null;
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-10 pt-6 sm:pt-10">
      <LiveRefresher />

      <header className="mb-6">
        <p className="text-sm font-medium text-emerald-700">
          {play.tenant.name}
        </p>
        <h1 className="text-2xl font-bold text-neutral-900">{play.title}</h1>
        <ul className="mt-1 text-sm text-neutral-500">
          {courtsSummary(play.courts, play.endTime).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {play.pricePerPerson != null && (
          <p className="text-sm text-neutral-500">
            R$ {(play.pricePerPerson / 100).toFixed(2).replace(".", ",")} por pessoa
          </p>
        )}
      </header>

      <form
        action={signUp}
        className="mb-8 space-y-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
      >
        <input type="hidden" name="tenantSlug" value={tenantSlug} />
        <input type="hidden" name="playSlug" value={playSlug} />
        <input type="hidden" name="playId" value={play.id} />

        <ArrivalTimePicker times={times} />

        <NameChipsInput
          initialName={profile?.name}
          initialGuests={profile?.guests}
        />

        <button
          type="submit"
          className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800"
        >
          Entrar na lista
        </button>
      </form>

      <section className="space-y-6">
        <h2 className="text-lg font-semibold text-neutral-900">
          Lista ao vivo
        </h2>
        <div>
          <ol className="list-decimal space-y-1.5 pl-6 text-[15px] text-neutral-800">
            {state.confirmed.length === 0 && (
              <li className="list-none text-neutral-400">
                Ninguém confirmado ainda
              </li>
            )}
            {state.confirmed.map((p) => (
              <li key={p.id}>
                {p.name} <span className="text-neutral-400">{p.arrivalTime}</span>
              </li>
            ))}
          </ol>
        </div>
        {state.waitlist.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-amber-600">
              Lista de espera
            </p>
            <ol className="list-decimal space-y-1.5 pl-6 text-[15px] text-neutral-600">
              {state.waitlist.map((p) => (
                <li key={p.id}>
                  {p.name}{" "}
                  <span className="text-neutral-400">{p.arrivalTime}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <p className="mt-10 text-center text-xs text-neutral-400">
        Precisa sair? Use o link que apareceu quando você entrou na lista.
      </p>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-lg px-4 py-8 text-sm text-neutral-400">
      Carregando...
    </div>
  );
}

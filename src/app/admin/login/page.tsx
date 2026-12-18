import { Suspense } from "react";
import { login } from "../actions";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-6 text-xl font-bold text-neutral-900">Painel do organizador</h1>
      <form action={login} className="space-y-3">
        <input
          type="password"
          name="password"
          required
          autoFocus
          placeholder="Senha"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        />
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-2 font-medium text-white hover:bg-emerald-700"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}

async function LoginError({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  if (!erro) return null;
  return <p className="text-sm text-red-600">Senha incorreta.</p>;
}

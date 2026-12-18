import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 text-center">
      <h1 className="text-2xl font-bold text-neutral-900">Plays</h1>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">
        Organização de plays de beach tennis — cadastro, lista ao vivo e lista
        de espera, sem bagunça no grupo.
      </p>
      <Link
        href="/t/arena-exemplo/play-de-sexta"
        className="mt-6 rounded-full bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Ver play de demonstração
      </Link>
    </div>
  );
}

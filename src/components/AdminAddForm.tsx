"use client";

import { useState, useTransition } from "react";
import { NameChipsInput } from "@/components/NameChipsInput";
import { ArrivalTimePicker } from "@/components/ArrivalTimePicker";

export function AdminAddForm({
  action,
  hidden,
  times,
}: {
  action: (formData: FormData) => Promise<void>;
  hidden: Record<string, string>;
  times: string[];
}) {
  const [round, setRound] = useState(0);
  const [pending, startTransition] = useTransition();

  return (
    <form
      key={round}
      action={(formData) =>
        startTransition(async () => {
          await action(formData);
          setRound((r) => r + 1);
        })
      }
      className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4"
    >
      <h2 className="font-semibold text-neutral-900">Adicionar pessoa</h2>
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      <NameChipsInput />

      <ArrivalTimePicker times={times} label="Horário de chegada" />

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white active:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Adicionando..." : "Adicionar na lista"}
      </button>
      <p className="text-xs text-neutral-500">
        Entra no fim da fila, igual quem se inscreve pelo link. Se estiver cheio, vai pra espera.
      </p>
    </form>
  );
}

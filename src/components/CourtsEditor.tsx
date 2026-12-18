"use client";

import { useState } from "react";

type CourtRow = { key: number; name: string; start: string };

const inputClass = "rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm";

export function CourtsEditor({
  initialDefault,
  initialCourts,
}: {
  initialDefault: string;
  initialCourts: { name: string; start: string }[];
}) {
  const [defaultStart, setDefaultStart] = useState(initialDefault);
  const [courts, setCourts] = useState<CourtRow[]>(
    initialCourts.map((c, i) => ({ key: i, ...c }))
  );
  const [nextKey, setNextKey] = useState(initialCourts.length);

  function changeDefault(value: string) {
    setCourts((prev) =>
      prev.map((c) => (c.start === defaultStart ? { ...c, start: value } : c))
    );
    setDefaultStart(value);
  }

  function update(key: number, patch: Partial<CourtRow>) {
    setCourts((prev) => prev.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  }

  function add() {
    setCourts((prev) => [
      ...prev,
      { key: nextKey, name: `Quadra ${prev.length + 1}`, start: defaultStart },
    ]);
    setNextKey((k) => k + 1);
  }

  function remove(key: number) {
    setCourts((prev) => prev.filter((c) => c.key !== key));
  }

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-3 sm:col-span-2">
      <label className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-neutral-700">Quadras abrem às</span>
        <input
          type="time"
          step={900}
          value={defaultStart}
          onChange={(e) => changeDefault(e.target.value)}
          className={inputClass}
        />
      </label>

      <ul className="space-y-2">
        {courts.map((c) => {
          const custom = c.start !== defaultStart;
          return (
            <li key={c.key} className="flex items-center gap-2">
              <input
                name="courtName"
                value={c.name}
                required
                onChange={(e) => update(c.key, { name: e.target.value })}
                className={`${inputClass} min-w-0 flex-1`}
              />
              <input
                name="courtStart"
                type="time"
                step={900}
                value={c.start}
                required
                onChange={(e) => update(c.key, { start: e.target.value })}
                className={`${inputClass} w-[7.5rem] shrink-0 ${custom ? "border-amber-400 bg-amber-50" : ""}`}
                aria-label={`${c.name} abre às`}
              />
              <button
                type="button"
                onClick={() => remove(c.key)}
                disabled={courts.length === 1}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl text-neutral-400 hover:text-red-600 active:bg-red-50 disabled:opacity-30"
                aria-label={`Remover ${c.name}`}
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={add}
        className="w-full rounded-lg border border-dashed border-emerald-400 py-2.5 text-sm font-medium text-emerald-700 active:bg-emerald-50"
      >
        + Adicionar quadra
      </button>
      <p className="text-xs text-neutral-500">
        Mude o horário de uma quadra só se ela abrir mais tarde (ex: 17:30).
      </p>
    </div>
  );
}

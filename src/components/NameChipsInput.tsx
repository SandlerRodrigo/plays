"use client";

import { useState } from "react";

export function NameChipsInput({
  initialName,
  initialGuests,
}: {
  initialName?: string;
  initialGuests?: string[];
}) {
  const [chips, setChips] = useState<string[]>(
    [initialName, ...(initialGuests ?? [])].filter(
      (v): v is string => Boolean(v && v.trim())
    )
  );
  const [draft, setDraft] = useState("");

  function commit() {
    const value = draft.trim();
    if (!value || chips.includes(value)) {
      setDraft("");
      return;
    }
    setChips((prev) => [...prev, value]);
    setDraft("");
  }

  function remove(name: string) {
    setChips((prev) => prev.filter((c) => c !== name));
  }

  return (
    <div className="space-y-2">
      <label htmlFor="name-draft" className="block text-sm font-medium text-neutral-700">
        Quem vem? (você e os convidados)
      </label>
      <div className="rounded-xl border border-neutral-300 bg-white p-2 focus-within:border-emerald-500">
        {chips.length > 0 && (
          <ul className="mb-1 flex flex-wrap gap-2">
            {chips.map((name) => (
              <li
                key={name}
                className="flex items-center rounded-full bg-emerald-100 py-1 pl-3 text-[15px] text-emerald-900"
              >
                {name}
                <button
                  type="button"
                  onClick={() => remove(name)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-emerald-700 active:bg-emerald-200"
                  aria-label={`Remover ${name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center gap-2">
          <input
            id="name-draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                commit();
              }
              if (e.key === "Backspace" && draft === "" && chips.length > 0) {
                setChips((prev) => prev.slice(0, -1));
              }
            }}
            onBlur={commit}
            enterKeyHint="done"
            autoCapitalize="words"
            autoComplete="off"
            autoCorrect="off"
            placeholder={chips.length === 0 ? "Nome e sobrenome" : "Adicionar outro nome"}
            className="min-w-0 flex-1 border-none px-2 py-2 text-sm outline-none"
          />
          {draft.trim() && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={commit}
              className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white active:bg-emerald-700"
            >
              Adicionar
            </button>
          )}
        </div>
      </div>
      <p className="text-xs text-neutral-500">
        {chips.length === 0
          ? "Pode adicionar quantos nomes quiser."
          : `${chips.length} ${chips.length === 1 ? "pessoa" : "pessoas"} nesta entrada.`}
      </p>
      {chips.map((name) => (
        <input key={name} type="hidden" name="names" value={name} />
      ))}
    </div>
  );
}

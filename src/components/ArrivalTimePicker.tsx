export function ArrivalTimePicker({
  times,
  label = "Que horas vocês chegam?",
}: {
  times: string[];
  label?: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 block text-sm font-medium text-neutral-700">{label}</legend>
      <div
        className="grid grid-cols-4 gap-2 sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
        style={{ "--cols": times.length <= 8 ? times.length : Math.ceil(times.length / 2) } as React.CSSProperties}
      >
        {times.map((t, i) => (
          <label key={t} className="relative">
            <input
              type="radio"
              name="arrivalTime"
              value={t}
              required={i === 0}
              className="peer sr-only"
            />
            <span className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-neutral-300 bg-white text-[15px] font-medium text-neutral-700 transition-colors peer-checked:border-emerald-600 peer-checked:bg-emerald-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400 active:bg-neutral-100">
              {t}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

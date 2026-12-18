export function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

export function toTimeInput(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseTimeInput(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

function joinNames(names: string[]) {
  return names.length <= 1
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

export function courtsSummary(
  courts: { name: string; availableFrom: number }[],
  endTime: number
) {
  const end = formatTime(endTime);
  const starts = [...new Set(courts.map((c) => c.availableFrom))];

  if (starts.length <= 1) {
    const start = starts[0] ?? endTime;
    const label = courts.length === 1 ? courts[0].name : `${courts.length} quadras`;
    return [`${label} · ${formatTime(start)} às ${end}`];
  }

  return starts
    .sort((a, b) => a - b)
    .map((start) => {
      const names = courts.filter((c) => c.availableFrom === start).map((c) => c.name);
      return `${joinNames(names)} · ${formatTime(start)} às ${end}`;
    });
}

import { getPlayState } from "@/lib/plays";

type PlayState = Awaited<ReturnType<typeof getPlayState>>;

export function formatListMessage(state: PlayState) {
  const lines: string[] = [`*${state.play.title}*`, ""];

  if (state.confirmed.length === 0) {
    lines.push("_ninguém confirmado ainda_");
  } else {
    state.confirmed.forEach((p, i) => lines.push(`${i + 1}. ${p.name} ${p.arrivalTime}`));
  }

  if (state.waitlist.length > 0) {
    lines.push("");
    lines.push("Lista de espera:");
    state.waitlist.forEach((p, i) => lines.push(`${i + 1}. ${p.name} ${p.arrivalTime}`));
  }

  return lines.join("\n").trim();
}

/**
 * Stub notifier: every list change calls this. Swap the body for a real
 * WhatsApp send (e.g. a Baileys session logged in as the tenant's dedicated
 * number, already a member of the group) once that's wired up — the rest of
 * the app doesn't need to change, it just calls this function.
 */
export async function notifyListChanged(playId: string) {
  const state = await getPlayState(playId);
  const message = formatListMessage(state);
  console.log(
    `[whatsapp-poster] would repost to "${state.play.whatsappGroup ?? "(sem grupo configurado)"}":\n${message}`
  );
}

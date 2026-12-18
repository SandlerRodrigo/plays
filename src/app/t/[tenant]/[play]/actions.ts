"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addParticipants, cancelParticipant } from "@/lib/plays";
import { notifyListChanged } from "@/lib/whatsapp-poster";

const PROFILE_COOKIE = "plays_profile";

export async function signUp(formData: FormData) {
  const tenantSlug = String(formData.get("tenantSlug"));
  const playSlug = String(formData.get("playSlug"));
  const playId = String(formData.get("playId") ?? "");
  const arrivalTime = String(formData.get("arrivalTime") ?? "");
  const names = formData
    .getAll("names")
    .map((n) => String(n).trim())
    .filter(Boolean);

  if (!playId || !arrivalTime || names.length === 0) {
    redirect(`/t/${tenantSlug}/${playSlug}`);
  }

  const { submission } = await addParticipants(playId, arrivalTime, names);

  const cookieStore = await cookies();
  cookieStore.set(
    PROFILE_COOKIE,
    JSON.stringify({ name: names[0], guests: names.slice(1) }),
    { maxAge: 60 * 60 * 24 * 180, path: "/" }
  );

  await notifyListChanged(playId);
  revalidatePath(`/t/${tenantSlug}/${playSlug}`);
  redirect(`/t/${tenantSlug}/${playSlug}/entry/${submission.token}`);
}

export async function cancelParticipantAction(formData: FormData) {
  const tenantSlug = String(formData.get("tenantSlug"));
  const playSlug = String(formData.get("playSlug"));
  const token = String(formData.get("token"));
  const participantId = String(formData.get("participantId"));

  const { playId } = await cancelParticipant(participantId);

  await notifyListChanged(playId);
  revalidatePath(`/t/${tenantSlug}/${playSlug}`);
  revalidatePath(`/t/${tenantSlug}/${playSlug}/entry/${token}`);
}

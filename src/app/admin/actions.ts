"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { addParticipants, cancelParticipant } from "@/lib/plays";
import { notifyListChanged } from "@/lib/whatsapp-poster";
import { parseTimeInput } from "@/lib/time";
import {
  endAdminSession,
  passwordMatches,
  requireAdmin,
  startAdminSession,
} from "@/lib/admin-auth";

export async function login(formData: FormData) {
  if (!passwordMatches(String(formData.get("password") ?? ""))) {
    redirect("/admin/login?erro=1");
  }
  await startAdminSession();
  redirect("/admin");
}

export async function logout() {
  await endAdminSession();
  redirect("/admin/login");
}

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "play";
}

function intField(formData: FormData, name: string, min: number, max: number) {
  const value = Number(formData.get(name));
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`Campo inválido: ${name}`);
  }
  return value;
}

export async function createPlay(formData: FormData) {
  await requireAdmin();

  const tenantSlug = String(formData.get("tenantSlug"));
  const tenant = await db.tenant.findUniqueOrThrow({ where: { slug: tenantSlug } });

  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Título obrigatório");

  const capacity = intField(formData, "capacity", 1, 500);

  const endTime = parseTimeInput(String(formData.get("endTime") ?? ""));
  if (endTime == null) throw new Error("Horário de término inválido");

  const names = formData.getAll("courtName").map((n) => String(n).trim());
  const starts = formData.getAll("courtStart").map((s) => parseTimeInput(String(s)));
  if (names.length === 0 || names.length !== starts.length || names.length > 50) {
    throw new Error("Quadras inválidas");
  }
  const courts = names.map((name, i) => {
    const availableFrom = starts[i];
    if (!name || availableFrom == null || availableFrom >= endTime) {
      throw new Error(`Quadra inválida: ${name || i + 1}`);
    }
    return { name, availableFrom, order: i };
  });

  const priceRaw = String(formData.get("price") ?? "").replace(",", ".").trim();
  const price = priceRaw ? Math.round(Number(priceRaw) * 100) : null;
  if (price != null && (!Number.isFinite(price) || price < 0)) {
    throw new Error("Preço inválido");
  }

  const whatsappGroup = String(formData.get("whatsappGroup") ?? "").trim() || null;

  const base = slugify(title);
  let slug = base;
  for (let i = 2; await db.play.findFirst({ where: { tenantId: tenant.id, slug } }); i++) {
    slug = `${base}-${i}`;
  }

  await db.play.create({
    data: {
      tenantId: tenant.id,
      slug,
      title,
      capacity,
      endTime,
      pricePerPerson: price,
      whatsappGroup,
      courts: { create: courts },
    },
  });

  revalidatePath(`/admin/${tenantSlug}`);
  redirect(`/admin/${tenantSlug}/${slug}`);
}

export async function addParticipantsAsAdmin(formData: FormData) {
  await requireAdmin();

  const tenantSlug = String(formData.get("tenantSlug"));
  const playSlug = String(formData.get("playSlug"));
  const playId = String(formData.get("playId"));
  const arrivalTime = String(formData.get("arrivalTime") ?? "");
  const names = formData
    .getAll("names")
    .map((n) => String(n).trim())
    .filter(Boolean);

  if (!arrivalTime || names.length === 0) return;

  await addParticipants(playId, arrivalTime, names);

  await notifyListChanged(playId);
  revalidatePath(`/admin/${tenantSlug}/${playSlug}`);
  revalidatePath(`/t/${tenantSlug}/${playSlug}`);
}

export async function removeParticipant(formData: FormData) {
  await requireAdmin();

  const tenantSlug = String(formData.get("tenantSlug"));
  const playSlug = String(formData.get("playSlug"));
  const participantId = String(formData.get("participantId"));

  const { playId } = await cancelParticipant(participantId);

  await notifyListChanged(playId);
  revalidatePath(`/admin/${tenantSlug}/${playSlug}`);
  revalidatePath(`/t/${tenantSlug}/${playSlug}`);
}

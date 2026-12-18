import { randomUUID } from "crypto";
import { db } from "@/lib/db";

const playInclude = {
  tenant: true,
  courts: { orderBy: { order: "asc" } },
} as const;

export async function getPlayBySlug(tenantSlug: string, playSlug: string) {
  return db.play.findFirst({
    where: { slug: playSlug, tenant: { slug: tenantSlug } },
    include: playInclude,
  });
}

export function arrivalTimeOptions(play: {
  endTime: number;
  courts: { availableFrom: number }[];
}) {
  const firstOpen = Math.min(...play.courts.map((c) => c.availableFrom), play.endTime);
  const options: string[] = [];
  for (let h = Math.ceil(firstOpen / 60); h <= Math.floor(play.endTime / 60); h++) {
    options.push(`${h}h`);
  }
  return options;
}

export async function getPlayState(playId: string) {
  const play = await db.play.findUniqueOrThrow({
    where: { id: playId },
    include: playInclude,
  });

  const participants = await db.participant.findMany({
    where: { playId, status: { not: "CANCELED" } },
    orderBy: { createdAt: "asc" },
  });

  return {
    play,
    confirmed: participants.filter((p) => p.status === "CONFIRMED"),
    waitlist: participants.filter((p) => p.status === "WAITLIST"),
  };
}

export async function getSubmission(token: string) {
  return db.submission.findUnique({
    where: { token },
    include: { participants: true },
  });
}

export async function addParticipants(
  playId: string,
  arrivalTime: string,
  names: string[]
) {
  return db.$transaction(async (tx) => {
    const play = await tx.play.findUniqueOrThrow({ where: { id: playId } });
    const confirmedCount = await tx.participant.count({
      where: { playId, status: "CONFIRMED" },
    });
    let available = play.capacity - confirmedCount;

    const submission = await tx.submission.create({
      data: { token: randomUUID() },
    });

    const participants = [];
    for (const name of names) {
      const status = available > 0 ? "CONFIRMED" : "WAITLIST";
      if (available > 0) available -= 1;
      participants.push(
        await tx.participant.create({
          data: { submissionId: submission.id, playId, name, arrivalTime, status },
        })
      );
    }

    return { submission, participants, playId };
  });
}

export async function cancelParticipant(participantId: string) {
  return db.$transaction(async (tx) => {
    const participant = await tx.participant.findUniqueOrThrow({
      where: { id: participantId },
    });

    if (participant.status === "CANCELED") {
      return { playId: participant.playId };
    }

    const wasConfirmed = participant.status === "CONFIRMED";

    await tx.participant.update({
      where: { id: participantId },
      data: { status: "CANCELED", canceledAt: new Date() },
    });

    if (wasConfirmed) {
      const next = await tx.participant.findFirst({
        where: { playId: participant.playId, status: "WAITLIST" },
        orderBy: { createdAt: "asc" },
      });
      if (next) {
        await tx.participant.update({
          where: { id: next.id },
          data: { status: "CONFIRMED" },
        });
      }
    }

    return { playId: participant.playId };
  });
}

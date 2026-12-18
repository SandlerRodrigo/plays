import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const db = new PrismaClient({ adapter });

async function main() {
  const tenant = await db.tenant.upsert({
    where: { slug: "arena-exemplo" },
    update: {},
    create: { slug: "arena-exemplo", name: "Arena Exemplo" },
  });

  const play = await db.play.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: "play-de-sexta" } },
    update: {},
    create: {
      tenantId: tenant.id,
      slug: "play-de-sexta",
      title: "Play de sexta",
      pricePerPerson: 3500,
      whatsappGroup: "Play da Arena",
      capacity: 35,
      endTime: 22 * 60,
      courts: {
        create: [1, 2, 3].map((n) => ({
          name: `Quadra ${n}`,
          availableFrom: 15 * 60,
          order: n - 1,
        })),
      },
    },
  });

  console.log(`Seeded tenant "${tenant.slug}" with play "${play.slug}"`);
  console.log(`Open: /t/${tenant.slug}/${play.slug}`);
}

main().finally(() => db.$disconnect());

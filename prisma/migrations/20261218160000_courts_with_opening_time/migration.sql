-- CreateTable
CREATE TABLE "Court" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "playId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "availableFrom" INTEGER NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Court_playId_fkey" FOREIGN KEY ("playId") REFERENCES "Play" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Turn each play's courtsCount/startHour into one Court row per court
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 50)
INSERT INTO "Court" ("id", "playId", "name", "availableFrom", "order")
SELECT lower(hex(randomblob(12))), p."id", 'Quadra ' || n.i, p."startHour" * 60, n.i - 1
FROM "Play" p JOIN n ON n.i <= p."courtsCount";

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Play" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "pricePerPerson" INTEGER,
    "whatsappGroup" TEXT,
    "capacity" INTEGER NOT NULL,
    "endTime" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Play_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Play" ("id", "tenantId", "slug", "title", "pricePerPerson", "whatsappGroup", "capacity", "endTime", "createdAt")
SELECT "id", "tenantId", "slug", "title", "pricePerPerson", "whatsappGroup", "capacity", "endHour" * 60, "createdAt" FROM "Play";
DROP TABLE "Play";
ALTER TABLE "new_Play" RENAME TO "Play";
CREATE UNIQUE INDEX "Play_tenantId_slug_key" ON "Play"("tenantId", "slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

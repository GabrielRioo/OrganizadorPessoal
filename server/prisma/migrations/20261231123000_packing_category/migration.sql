-- CreateEnum
CREATE TYPE "PackingCategory" AS ENUM ('CLOTHES', 'HYGIENE', 'HEALTH', 'SHOES', 'ELECTRONICS', 'BEACH', 'DOCUMENTS', 'ACCESSORIES', 'OTHER');

-- AlterTable
ALTER TABLE "PackingItem" ADD COLUMN "category" "PackingCategory";

-- AlterTable
ALTER TABLE "TripChecklistItem" ADD COLUMN "category" "PackingCategory";

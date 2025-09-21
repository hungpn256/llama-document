/*
  Warnings:

  - You are about to drop the column `embedding` on the `documents` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."documents" DROP COLUMN "embedding";

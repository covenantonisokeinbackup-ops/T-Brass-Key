-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "available" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "videoUrl" TEXT;

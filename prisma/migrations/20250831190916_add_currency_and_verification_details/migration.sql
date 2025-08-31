-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'SOL',
ADD COLUMN     "verificationDetails" TEXT;

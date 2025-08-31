/*
  Warnings:

  - You are about to alter the column `amountSol` on the `Payment` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,6)` to `Decimal(10,9)`.
  - You are about to alter the column `feeSol` on the `Payment` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,6)` to `Decimal(10,9)`.

*/
-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "productId" TEXT,
ALTER COLUMN "amountSol" SET DATA TYPE DECIMAL(10,9),
ALTER COLUMN "feeSol" SET DATA TYPE DECIMAL(10,9);

-- CreateTable
CREATE TABLE "public"."SubscriptionProduct" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "priceSol" DECIMAL(10,9) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubscriptionProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubscriptionProduct_userId_idx" ON "public"."SubscriptionProduct"("userId");

-- CreateIndex
CREATE INDEX "Payment_productId_idx" ON "public"."Payment"("productId");

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."SubscriptionProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SubscriptionProduct" ADD CONSTRAINT "SubscriptionProduct_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

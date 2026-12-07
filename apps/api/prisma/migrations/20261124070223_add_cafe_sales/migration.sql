-- CreateTable
CREATE TABLE "CafeSale" (
    "id" TEXT NOT NULL,
    "cafeId" TEXT NOT NULL,
    "menuItemId" TEXT,
    "redemptionId" TEXT,
    "amountPaise" INTEGER NOT NULL,
    "note" TEXT,
    "recordedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CafeSale_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CafeSale_cafeId_createdAt_idx" ON "CafeSale"("cafeId", "createdAt");

-- AddForeignKey
ALTER TABLE "CafeSale" ADD CONSTRAINT "CafeSale_cafeId_fkey" FOREIGN KEY ("cafeId") REFERENCES "Cafe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CafeSale" ADD CONSTRAINT "CafeSale_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CafeSale" ADD CONSTRAINT "CafeSale_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

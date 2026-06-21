-- DropForeignKey
ALTER TABLE "Patient" DROP CONSTRAINT "Patient_bedId_fkey";

-- DropIndex
DROP INDEX "Patient_bedId_key";

-- AlterTable
ALTER TABLE "Patient" ALTER COLUMN "bedId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_bedId_fkey" FOREIGN KEY ("bedId") REFERENCES "Bed"("id") ON DELETE SET NULL ON UPDATE CASCADE;

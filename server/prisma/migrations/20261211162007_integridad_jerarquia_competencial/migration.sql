/*
  Warnings:

  - A unique constraint covering the columns `[id,competenciaId]` on the table `Dimension` will be added. If there are existing duplicate values, this will fail.
  - Made the column `dimensionId` on table `Indicador` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Indicador" DROP CONSTRAINT "Indicador_dimensionId_fkey";

-- AlterTable
ALTER TABLE "Indicador" ALTER COLUMN "dimensionId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Dimension_id_competenciaId_key" ON "Dimension"("id", "competenciaId");

-- AddForeignKey
ALTER TABLE "Indicador" ADD CONSTRAINT "Indicador_dimensionId_competenciaId_fkey" FOREIGN KEY ("dimensionId", "competenciaId") REFERENCES "Dimension"("id", "competenciaId") ON DELETE RESTRICT ON UPDATE RESTRICT;

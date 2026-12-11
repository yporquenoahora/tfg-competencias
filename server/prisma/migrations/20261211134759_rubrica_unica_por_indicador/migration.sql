/*
  Warnings:

  - A unique constraint covering the columns `[indicadorId]` on the table `RubricaIndicador` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "RubricaIndicador_indicadorId_key" ON "RubricaIndicador"("indicadorId");

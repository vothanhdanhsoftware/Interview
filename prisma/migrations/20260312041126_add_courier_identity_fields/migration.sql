/*
  Warnings:

  - A unique constraint covering the columns `[citizen_id_number]` on the table `couriers` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[driver_license_number]` on the table `couriers` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "couriers" ADD COLUMN     "address" TEXT,
ADD COLUMN     "citizen_id_number" TEXT,
ADD COLUMN     "driver_license_number" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "couriers_citizen_id_number_key" ON "couriers"("citizen_id_number");

-- CreateIndex
CREATE UNIQUE INDEX "couriers_driver_license_number_key" ON "couriers"("driver_license_number");

/*
  Warnings:

  - Added the required column `company` to the `WorkExperience` table without a default value. This is not possible if the table is not empty.
  - Added the required column `jobTitle` to the `WorkExperience` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startDate` to the `WorkExperience` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "WorkExperience" ADD COLUMN     "company" VARCHAR(200) NOT NULL,
ADD COLUMN     "endDate" DATE,
ADD COLUMN     "jobTitle" VARCHAR(200) NOT NULL,
ADD COLUMN     "startDate" DATE NOT NULL,
ALTER COLUMN "description" DROP NOT NULL;

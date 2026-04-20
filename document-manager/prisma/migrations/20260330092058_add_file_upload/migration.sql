/*
  Warnings:

  - You are about to drop the column `content` on the `document` table. All the data in the column will be lost.
  - You are about to drop the `request` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `request` DROP FOREIGN KEY `Request_requesterId_fkey`;

-- AlterTable
ALTER TABLE `document` DROP COLUMN `content`,
    ADD COLUMN `fileUrl` VARCHAR(191) NULL;

-- DropTable
DROP TABLE `request`;

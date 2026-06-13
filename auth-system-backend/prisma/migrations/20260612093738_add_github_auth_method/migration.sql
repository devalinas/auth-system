-- AlterEnum
ALTER TYPE "AuthMethod" ADD VALUE 'GITHUB';

-- AlterTable
ALTER TABLE "accounts" ALTER COLUMN "expires_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "tokens" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

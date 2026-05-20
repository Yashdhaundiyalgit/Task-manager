-- Copy existing single-assignee links into TaskAssignment, then drop Task.assignedToId.

CREATE TABLE "TaskAssignment" (
    "id" SERIAL NOT NULL,
    "taskId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskAssignment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TaskAssignment_taskId_userId_key" ON "TaskAssignment"("taskId", "userId");

CREATE INDEX "TaskAssignment_userId_idx" ON "TaskAssignment"("userId");

ALTER TABLE "TaskAssignment" ADD CONSTRAINT "TaskAssignment_taskId_fkey"
  FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TaskAssignment" ADD CONSTRAINT "TaskAssignment_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "TaskAssignment" ("taskId", "userId")
SELECT "id", "assignedToId" FROM "Task" WHERE "assignedToId" IS NOT NULL;

ALTER TABLE "Task" DROP CONSTRAINT IF EXISTS "Task_assignedToId_fkey";

ALTER TABLE "Task" DROP COLUMN "assignedToId";

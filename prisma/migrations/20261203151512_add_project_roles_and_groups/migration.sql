-- AlterTable
ALTER TABLE "ProjectMember" ADD COLUMN     "customRoleId" TEXT;

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "groupId" TEXT;

-- CreateTable
CREATE TABLE "ProjectCustomRole" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT 'indigo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectCustomRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectGroup" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT 'indigo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectGroupMember" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectGroupMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectCustomRole_projectId_idx" ON "ProjectCustomRole"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCustomRole_projectId_name_key" ON "ProjectCustomRole"("projectId", "name");

-- CreateIndex
CREATE INDEX "ProjectGroup_projectId_idx" ON "ProjectGroup"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectGroup_projectId_name_key" ON "ProjectGroup"("projectId", "name");

-- CreateIndex
CREATE INDEX "ProjectGroupMember_userId_idx" ON "ProjectGroupMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectGroupMember_groupId_userId_key" ON "ProjectGroupMember"("groupId", "userId");

-- AddForeignKey
ALTER TABLE "ProjectCustomRole" ADD CONSTRAINT "ProjectCustomRole_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectGroup" ADD CONSTRAINT "ProjectGroup_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectGroupMember" ADD CONSTRAINT "ProjectGroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "ProjectGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectGroupMember" ADD CONSTRAINT "ProjectGroupMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMember" ADD CONSTRAINT "ProjectMember_customRoleId_fkey" FOREIGN KEY ("customRoleId") REFERENCES "ProjectCustomRole"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "ProjectGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

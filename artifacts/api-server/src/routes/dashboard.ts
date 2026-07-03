import { Router } from "express";
import { db } from "@workspace/db";
import { projectsTable, mediaTable, exportsTable, activityLogTable } from "@workspace/db";
import { eq, gte } from "drizzle-orm";
import { sql } from "drizzle-orm";

export const dashboardRouter = Router();

dashboardRouter.get("/summary", async (_req, res) => {
  const projects = await db.select().from(projectsTable);
  const media = await db.select().from(mediaTable);
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentExports = await db
    .select()
    .from(exportsTable)
    .where(eq(exportsTable.status, "complete"));
  const aiEdits = await db
    .select()
    .from(activityLogTable)
    .where(eq(activityLogTable.type, "ai_edit"));
  const recentAiEdits = aiEdits.filter((a) => a.createdAt >= oneWeekAgo);

  const totalStorage = media.reduce((sum, m) => sum + (m.size ?? 0), 0);

  res.json({
    totalProjects: projects.length,
    videoProjects: projects.filter((p) => p.type === "video").length,
    photoProjects: projects.filter((p) => p.type === "photo").length,
    totalMediaAssets: media.length,
    totalStorageUsed: totalStorage,
    recentExports: recentExports.length,
    aiEditsThisWeek: recentAiEdits.length,
  });
});

dashboardRouter.get("/recent", async (_req, res) => {
  const activities = await db
    .select()
    .from(activityLogTable)
    .orderBy(sql`${activityLogTable.createdAt} desc`)
    .limit(20);

  res.json(
    activities.map((a) => ({
      id: a.id,
      type: a.type,
      description: a.description,
      projectId: a.projectId ?? null,
      projectName: a.projectName ?? null,
      thumbnailUrl: a.thumbnailUrl ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  );
});

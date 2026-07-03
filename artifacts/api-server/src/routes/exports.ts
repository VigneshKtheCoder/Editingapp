import { Router } from "express";
import { db } from "@workspace/db";
import { exportsTable, activityLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateExportBody } from "@workspace/api-zod";

export const exportsRouter = Router();

const toExportResponse = (e: typeof exportsTable.$inferSelect) => ({
  id: e.id,
  projectId: e.projectId,
  status: e.status,
  format: e.format,
  quality: e.quality ?? "high",
  progress: e.progress ?? null,
  downloadUrl: e.downloadUrl ?? null,
  errorMessage: e.errorMessage ?? null,
  createdAt: e.createdAt.toISOString(),
  completedAt: e.completedAt ? e.completedAt.toISOString() : null,
});

exportsRouter.post("/projects/:id/exports", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const parsed = CreateExportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [job] = await db
    .insert(exportsTable)
    .values({
      projectId,
      status: "queued",
      format: parsed.data.format,
      quality: parsed.data.quality ?? "high",
      resolution: parsed.data.resolution,
      fps: parsed.data.fps,
      progress: 0,
    })
    .returning();

  // Simulate async export completion after a delay (in real app, this would be a queue)
  setTimeout(async () => {
    try {
      await db
        .update(exportsTable)
        .set({
          status: "processing",
          progress: 45,
        })
        .where(eq(exportsTable.id, job.id));

      setTimeout(async () => {
        try {
          await db
            .update(exportsTable)
            .set({
              status: "complete",
              progress: 100,
              downloadUrl: `/api/exports/${job.id}/download`,
              completedAt: new Date(),
            })
            .where(eq(exportsTable.id, job.id));

          await db.insert(activityLogTable).values({
            type: "export_complete",
            description: `Export complete: ${parsed.data.format.toUpperCase()} ${parsed.data.quality ?? "high"} quality`,
            projectId,
          });
        } catch (_) {}
      }, 8000);
    } catch (_) {}
  }, 3000);

  res.status(201).json(toExportResponse(job));
});

exportsRouter.get("/exports/:id", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const [job] = await db
    .select()
    .from(exportsTable)
    .where(eq(exportsTable.id, id));
  if (!job) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toExportResponse(job));
});

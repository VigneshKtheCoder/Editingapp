import { Router } from "express";
import { db } from "@workspace/db";
import { clipsTable, activityLogTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateClipBody, UpdateClipBody } from "@workspace/api-zod";

export const clipsRouter = Router();

const toClipResponse = (c: typeof clipsTable.$inferSelect) => ({
  id: c.id,
  projectId: c.projectId,
  mediaId: c.mediaId ?? null,
  trackIndex: c.trackIndex,
  startTime: c.startTime,
  endTime: c.endTime,
  trimStart: c.trimStart ?? 0,
  trimEnd: c.trimEnd ?? 0,
  type: c.type,
  order: c.order,
  label: c.label ?? null,
  mediaUrl: c.mediaUrl ?? null,
  thumbnailUrl: c.thumbnailUrl ?? null,
  colorGrade: (c.colorGrade as Record<string, unknown>) ?? {},
  transform: (c.transform as Record<string, unknown>) ?? {},
  textContent: c.textContent ?? null,
  textStyle: (c.textStyle as Record<string, unknown>) ?? {},
  effects: (c.effects as unknown[]) ?? [],
  keyframes: (c.keyframes as unknown[]) ?? [],
  opacity: c.opacity ?? 1,
  blendMode: c.blendMode ?? null,
  muted: c.muted ?? false,
  volume: c.volume ?? 1,
});

// List clips for a project
clipsRouter.get("/projects/:id/clips", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const rows = await db
    .select()
    .from(clipsTable)
    .where(eq(clipsTable.projectId, projectId))
    .orderBy(clipsTable.order);
  res.json(rows.map(toClipResponse));
});

// Create clip
clipsRouter.post("/projects/:id/clips", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const parsed = CreateClipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const existing = await db
    .select()
    .from(clipsTable)
    .where(eq(clipsTable.projectId, projectId));

  const [clip] = await db
    .insert(clipsTable)
    .values({
      projectId,
      mediaId: parsed.data.mediaId,
      trackIndex: parsed.data.trackIndex,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      trimStart: parsed.data.trimStart ?? 0,
      trimEnd: parsed.data.trimEnd ?? 0,
      type: parsed.data.type,
      order: existing.length,
      label: parsed.data.label,
      mediaUrl: parsed.data.mediaUrl,
      textContent: parsed.data.textContent,
      textStyle: (parsed.data.textStyle as Record<string, unknown>) ?? {},
      opacity: parsed.data.opacity ?? 1,
      volume: parsed.data.volume ?? 1,
    })
    .returning();

  await db.insert(activityLogTable).values({
    type: "project_edited",
    description: `Added ${parsed.data.type} clip to project`,
    projectId,
  });

  res.status(201).json(toClipResponse(clip));
});

// Update clip
clipsRouter.patch("/clips/:id", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const parsed = UpdateClipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const updates: Partial<typeof clipsTable.$inferInsert> = {};
  const d = parsed.data;
  if (d.trackIndex !== undefined) updates.trackIndex = d.trackIndex;
  if (d.startTime !== undefined) updates.startTime = d.startTime;
  if (d.endTime !== undefined) updates.endTime = d.endTime;
  if (d.trimStart !== undefined) updates.trimStart = d.trimStart;
  if (d.trimEnd !== undefined) updates.trimEnd = d.trimEnd;
  if (d.label !== undefined) updates.label = d.label;
  if (d.colorGrade !== undefined) updates.colorGrade = d.colorGrade as Record<string, unknown>;
  if (d.transform !== undefined) updates.transform = d.transform as Record<string, unknown>;
  if (d.textContent !== undefined) updates.textContent = d.textContent;
  if (d.textStyle !== undefined) updates.textStyle = d.textStyle as Record<string, unknown>;
  if (d.opacity !== undefined) updates.opacity = d.opacity;
  if (d.blendMode !== undefined) updates.blendMode = d.blendMode;
  if (d.muted !== undefined) updates.muted = d.muted;
  if (d.volume !== undefined) updates.volume = d.volume;
  if (d.keyframes !== undefined) updates.keyframes = d.keyframes as unknown[];

  const [updated] = await db
    .update(clipsTable)
    .set(updates)
    .where(eq(clipsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toClipResponse(updated));
});

// Delete clip
clipsRouter.delete("/clips/:id", async (req, res) => {
  await db.delete(clipsTable).where(eq(clipsTable.id, parseInt(req.params["id"] ?? "0")));
  res.status(204).send();
});

// Apply effect to clip
clipsRouter.post("/clips/:id/effects", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const [clip] = await db.select().from(clipsTable).where(eq(clipsTable.id, id));
  if (!clip) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const { effectId, params } = req.body as { effectId: string; params?: Record<string, unknown> };
  const existingEffects = (clip.effects as unknown[]) ?? [];
  const newEffect = { effectId, params: params ?? {}, enabled: true };
  const updatedEffects = [...existingEffects, newEffect];

  const [updated] = await db
    .update(clipsTable)
    .set({ effects: updatedEffects })
    .where(eq(clipsTable.id, id))
    .returning();

  res.json(toClipResponse(updated));
});

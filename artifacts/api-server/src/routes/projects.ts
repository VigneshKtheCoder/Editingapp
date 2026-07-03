import { Router } from "express";
import { db } from "@workspace/db";
import {
  projectsTable,
  clipsTable,
  chatMessagesTable,
  activityLogTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateProjectBody,
  UpdateProjectBody,
} from "@workspace/api-zod";

export const projectsRouter = Router();

// List projects
projectsRouter.get("/", async (req, res) => {
  const type = req.query["type"] as string | undefined;
  let rows;
  if (type && type !== "all") {
    rows = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.type, type))
      .orderBy(desc(projectsTable.updatedAt));
  } else {
    rows = await db
      .select()
      .from(projectsTable)
      .orderBy(desc(projectsTable.updatedAt));
  }

  // Attach clip counts
  const clipCounts = await db
    .select({ projectId: clipsTable.projectId })
    .from(clipsTable);
  const countMap: Record<number, number> = {};
  for (const c of clipCounts) {
    if (c.projectId) countMap[c.projectId] = (countMap[c.projectId] ?? 0) + 1;
  }

  const result = rows.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    duration: p.duration ?? null,
    thumbnailUrl: p.thumbnailUrl ?? null,
    resolution: p.resolution ?? null,
    fps: p.fps ?? null,
    clipCount: countMap[p.id] ?? 0,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  res.json(result);
});

// Create project
projectsRouter.post("/", async (req, res) => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { name, type, resolution, fps } = parsed.data;
  const [project] = await db
    .insert(projectsTable)
    .values({ name, type, resolution, fps, settings: {} })
    .returning();

  await db.insert(activityLogTable).values({
    type: "project_created",
    description: `Created project "${name}"`,
    projectId: project.id,
    projectName: name,
  });

  res.status(201).json({
    id: project.id,
    name: project.name,
    type: project.type,
    duration: project.duration ?? null,
    thumbnailUrl: project.thumbnailUrl ?? null,
    resolution: project.resolution ?? null,
    fps: project.fps ?? null,
    clipCount: 0,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  });
});

// Get project detail
projectsRouter.get("/:id", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const [project] = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.id, id));
  if (!project) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const clips = await db
    .select()
    .from(clipsTable)
    .where(eq(clipsTable.projectId, id))
    .orderBy(clipsTable.order);

  const chatMessages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.projectId, id))
    .orderBy(chatMessagesTable.createdAt);

  res.json({
    id: project.id,
    name: project.name,
    type: project.type,
    duration: project.duration ?? null,
    thumbnailUrl: project.thumbnailUrl ?? null,
    resolution: project.resolution ?? null,
    fps: project.fps ?? null,
    settings: project.settings ?? {},
    clips: clips.map((c) => ({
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
      colorGrade: c.colorGrade ?? {},
      transform: c.transform ?? {},
      textContent: c.textContent ?? null,
      textStyle: c.textStyle ?? {},
      effects: (c.effects as unknown[]) ?? [],
      keyframes: (c.keyframes as unknown[]) ?? [],
      opacity: c.opacity ?? 1,
      blendMode: c.blendMode ?? null,
      muted: c.muted ?? false,
      volume: c.volume ?? 1,
    })),
    chatMessages: chatMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      editOperations: (m.editOperations as unknown[]) ?? [],
      createdAt: m.createdAt.toISOString(),
    })),
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  });
});

// Update project
projectsRouter.patch("/:id", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const updates: Partial<typeof projectsTable.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.thumbnailUrl !== undefined)
    updates.thumbnailUrl = parsed.data.thumbnailUrl;
  if (parsed.data.settings !== undefined)
    updates.settings = parsed.data.settings as Record<string, unknown>;

  const [updated] = await db
    .update(projectsTable)
    .set(updates)
    .where(eq(projectsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const clipCount = await db
    .select()
    .from(clipsTable)
    .where(eq(clipsTable.projectId, id));

  res.json({
    id: updated.id,
    name: updated.name,
    type: updated.type,
    duration: updated.duration ?? null,
    thumbnailUrl: updated.thumbnailUrl ?? null,
    resolution: updated.resolution ?? null,
    fps: updated.fps ?? null,
    clipCount: clipCount.length,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

// Delete project — clean up all dependent rows first
projectsRouter.delete("/:id", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db.delete(clipsTable).where(eq(clipsTable.projectId, id));
  await db.delete(chatMessagesTable).where(eq(chatMessagesTable.projectId, id));
  await db.delete(activityLogTable).where(eq(activityLogTable.projectId, id));
  // Media assets are intentionally left — they may be reused. In a real app,
  // unreferenced media would be GC'd by a background job.
  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  res.status(204).send();
});

// Duplicate project
projectsRouter.post("/:id/duplicate", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const [original] = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.id, id));
  if (!original) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const [dup] = await db
    .insert(projectsTable)
    .values({
      name: `${original.name} (copy)`,
      type: original.type,
      resolution: original.resolution,
      fps: original.fps,
      settings: (original.settings as Record<string, unknown>) ?? {},
    })
    .returning();

  // Duplicate clips
  const clips = await db
    .select()
    .from(clipsTable)
    .where(eq(clipsTable.projectId, id));

  if (clips.length > 0) {
    await db.insert(clipsTable).values(
      clips.map((c) => ({
        projectId: dup.id,
        mediaId: c.mediaId,
        trackIndex: c.trackIndex,
        startTime: c.startTime,
        endTime: c.endTime,
        trimStart: c.trimStart,
        trimEnd: c.trimEnd,
        type: c.type,
        order: c.order,
        label: c.label,
        mediaUrl: c.mediaUrl,
        thumbnailUrl: c.thumbnailUrl,
        colorGrade: (c.colorGrade as Record<string, unknown>) ?? {},
        transform: (c.transform as Record<string, unknown>) ?? {},
        textContent: c.textContent,
        textStyle: (c.textStyle as Record<string, unknown>) ?? {},
        effects: (c.effects as unknown[]) ?? [],
        keyframes: (c.keyframes as unknown[]) ?? [],
        opacity: c.opacity,
        blendMode: c.blendMode,
        muted: c.muted,
        volume: c.volume,
      })),
    );
  }

  await db.insert(activityLogTable).values({
    type: "project_created",
    description: `Duplicated project "${original.name}"`,
    projectId: dup.id,
    projectName: dup.name,
  });

  res.status(201).json({
    id: dup.id,
    name: dup.name,
    type: dup.type,
    duration: dup.duration ?? null,
    thumbnailUrl: dup.thumbnailUrl ?? null,
    resolution: dup.resolution ?? null,
    fps: dup.fps ?? null,
    clipCount: clips.length,
    createdAt: dup.createdAt.toISOString(),
    updatedAt: dup.updatedAt.toISOString(),
  });
});

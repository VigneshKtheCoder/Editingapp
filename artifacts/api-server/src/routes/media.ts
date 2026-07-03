import { Router } from "express";
import { db } from "@workspace/db";
import { mediaTable, activityLogTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateMediaBody } from "@workspace/api-zod";

export const mediaRouter = Router();

const toMediaResponse = (m: typeof mediaTable.$inferSelect) => ({
  id: m.id,
  name: m.name,
  type: m.type,
  url: m.url,
  thumbnailUrl: m.thumbnailUrl ?? null,
  duration: m.duration ?? null,
  width: m.width ?? null,
  height: m.height ?? null,
  size: m.size,
  mimeType: m.mimeType,
  createdAt: m.createdAt.toISOString(),
});

mediaRouter.get("/", async (req, res) => {
  const projectId = req.query["projectId"] ? parseInt(req.query["projectId"] as string) : undefined;
  const type = req.query["type"] as string | undefined;

  const conditions = [];
  if (projectId) conditions.push(eq(mediaTable.projectId, projectId));
  if (type) conditions.push(eq(mediaTable.type, type));

  const rows = conditions.length
    ? await db.select().from(mediaTable).where(and(...conditions))
    : await db.select().from(mediaTable);

  res.json(rows.map(toMediaResponse));
});

mediaRouter.post("/", async (req, res) => {
  const parsed = CreateMediaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [media] = await db.insert(mediaTable).values(parsed.data).returning();

  await db.insert(activityLogTable).values({
    type: "media_uploaded",
    description: `Uploaded ${parsed.data.type} "${parsed.data.name}"`,
    projectId: parsed.data.projectId ?? undefined,
  });

  res.status(201).json(toMediaResponse(media));
});

mediaRouter.get("/:id", async (req, res) => {
  const id = parseInt(req.params["id"] ?? "0");
  const [media] = await db.select().from(mediaTable).where(eq(mediaTable.id, id));
  if (!media) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toMediaResponse(media));
});

mediaRouter.delete("/:id", async (req, res) => {
  await db.delete(mediaTable).where(eq(mediaTable.id, parseInt(req.params["id"] ?? "0")));
  res.status(204).send();
});

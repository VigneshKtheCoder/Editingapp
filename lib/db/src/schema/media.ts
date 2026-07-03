import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mediaTable = pgTable("media", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'photo' | 'video' | 'audio'
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  duration: real("duration"),
  width: integer("width"),
  height: integer("height"),
  size: integer("size").notNull().default(0),
  mimeType: text("mime_type").notNull().default("application/octet-stream"),
  projectId: integer("project_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMediaSchema = createInsertSchema(mediaTable).omit({ id: true, createdAt: true });
export type InsertMedia = z.infer<typeof insertMediaSchema>;
export type Media = typeof mediaTable.$inferSelect;

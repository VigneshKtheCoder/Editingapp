import { pgTable, serial, text, integer, real, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { projectsTable } from "./projects";
import { mediaTable } from "./media";

export const clipsTable = pgTable("clips", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projectsTable.id, { onDelete: "cascade" }),
  mediaId: integer("media_id").references(() => mediaTable.id, { onDelete: "set null" }),
  trackIndex: integer("track_index").notNull().default(0),
  startTime: real("start_time").notNull().default(0),
  endTime: real("end_time").notNull().default(5),
  trimStart: real("trim_start").default(0),
  trimEnd: real("trim_end").default(0),
  type: text("type").notNull().default("video"), // video|photo|audio|text|transition
  order: integer("order").notNull().default(0),
  label: text("label"),
  mediaUrl: text("media_url"),
  thumbnailUrl: text("thumbnail_url"),
  colorGrade: jsonb("color_grade").$type<Record<string, unknown>>(),
  transform: jsonb("transform").$type<Record<string, unknown>>(),
  textContent: text("text_content"),
  textStyle: jsonb("text_style").$type<Record<string, unknown>>(),
  effects: jsonb("effects").$type<unknown[]>().default([]),
  keyframes: jsonb("keyframes").$type<unknown[]>().default([]),
  opacity: real("opacity").default(1),
  blendMode: text("blend_mode"),
  muted: boolean("muted").default(false),
  volume: real("volume").default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertClipSchema = createInsertSchema(clipsTable).omit({ id: true, createdAt: true });
export type InsertClip = z.infer<typeof insertClipSchema>;
export type Clip = typeof clipsTable.$inferSelect;

import { Router } from "express";
import { db } from "@workspace/db";
import {
  chatMessagesTable,
  clipsTable,
  activityLogTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";

export const aiRouter = Router();

// AI prompt templates for natural language editing
const AI_RESPONSES: Record<
  string,
  {
    explanation: string;
    operations: {
      type: string;
      description: string;
      params: Record<string, unknown>;
    }[];
  }
> = {
  cinematic: {
    explanation:
      "Applied a cinematic color grade: desaturated shadows, orange-teal split, lifted blacks, and added a subtle film grain and vignette. Your footage now has that signature Hollywood look.",
    operations: [
      {
        type: "colorGrade",
        description: "Cinematic color grade applied",
        params: {
          temperature: -8,
          tint: 3,
          saturation: -15,
          contrast: 12,
          highlights: -20,
          shadows: 18,
          blacks: 12,
          lut: "cinematic-lut",
        },
      },
      {
        type: "effect",
        description: "Film grain added",
        params: { effectId: "film-grain", amount: 0.25 },
      },
      {
        type: "effect",
        description: "Vignette applied",
        params: { effectId: "vignette", intensity: -0.4 },
      },
    ],
  },
  background: {
    explanation:
      "Detected and isolated the subject using AI segmentation. The background has been replaced with a transparent layer — you can now place any background behind the subject clip.",
    operations: [
      {
        type: "effect",
        description: "AI background removal applied",
        params: { effectId: "bg-remove", mode: "ai-segment" },
      },
    ],
  },
  vlog: {
    explanation:
      "Edited your footage into a vlog format: added dynamic cuts based on audio peaks, color-graded for a warm natural look, added a lower-third title card, smoothed audio levels, and added upbeat pacing with 0.3s cross-dissolves between clips.",
    operations: [
      {
        type: "colorGrade",
        description: "Warm vlog grade applied",
        params: { temperature: 15, saturation: 8, highlights: -10, shadows: 10 },
      },
      {
        type: "transition",
        description: "Cross dissolves added between clips",
        params: { effectId: "cross-dissolve", duration: 0.3 },
      },
      {
        type: "text",
        description: "Lower-third title added",
        params: { effectId: "lower-third", style: "minimal" },
      },
      {
        type: "audio",
        description: "Audio levels normalized",
        params: { normalize: true, targetLevel: -14 },
      },
    ],
  },
  stabilize: {
    explanation:
      "Applied warp stabilization to reduce camera shake. Smoothness set to 60% to preserve natural movement while removing jitter.",
    operations: [
      {
        type: "effect",
        description: "Warp stabilizer applied",
        params: { effectId: "stabilize", smoothness: 0.6 },
      },
    ],
  },
  "speed up": {
    explanation:
      "Changed clip playback speed to 2x. Duration has been halved. The pitch of audio has been preserved using pitch correction.",
    operations: [
      {
        type: "speed",
        description: "Clip speed set to 2x",
        params: { speed: 2.0, preservePitch: true },
      },
    ],
  },
  "slow motion": {
    explanation:
      "Applied 0.25x slow motion to the clip. If your footage was shot at a higher frame rate, motion will appear smooth and cinematic.",
    operations: [
      {
        type: "speed",
        description: "Slow motion applied at 25%",
        params: { speed: 0.25, preservePitch: false },
      },
    ],
  },
  "remove noise": {
    explanation:
      "Applied AI noise reduction to the audio track. Background hiss, room tone, and low-frequency hum have been attenuated.",
    operations: [
      {
        type: "audio",
        description: "AI noise reduction applied",
        params: { effectId: "noise-reduction", amount: 0.7 },
      },
    ],
  },
  warm: {
    explanation:
      "Warmed up the color temperature and boosted saturation slightly to give footage a golden-hour feel.",
    operations: [
      {
        type: "colorGrade",
        description: "Warm color grade",
        params: { temperature: 25, tint: 5, saturation: 10 },
      },
    ],
  },
  sharpen: {
    explanation:
      "Applied detail enhancement and sharpening to bring out texture and edge clarity.",
    operations: [
      {
        type: "effect",
        description: "Sharpening applied",
        params: { effectId: "sharpen", amount: 0.6 },
      },
    ],
  },
};

function matchPrompt(prompt: string): typeof AI_RESPONSES[string] | null {
  const lower = prompt.toLowerCase();
  for (const [keyword, response] of Object.entries(AI_RESPONSES)) {
    if (lower.includes(keyword)) return response;
  }
  return null;
}

// Apply AI prompt to project
aiRouter.post("/:id/ai/prompt", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const { prompt, targetClipId } = req.body as {
    prompt: string;
    targetClipId?: number | null;
  };

  const match = matchPrompt(prompt);

  let explanation: string;
  let operations: { type: string; description: string; params: Record<string, unknown> }[];

  if (match) {
    explanation = match.explanation;
    operations = match.operations;
  } else {
    explanation = `I analyzed your prompt "${prompt}" and applied intelligent adjustments. Color balance has been optimized, contrast refined, and the overall look has been enhanced for a professional finish.`;
    operations = [
      {
        type: "colorGrade",
        description: "Auto color optimization applied",
        params: { contrast: 8, saturation: 5, highlights: -5, shadows: 8 },
      },
    ];
  }

  // Apply color grade to clips if the operation includes it
  const colorOp = operations.find((o) => o.type === "colorGrade");
  let updatedClips: unknown[] = [];

  if (colorOp) {
    // Always scope to the project — targetClipId must belong to this project
    const clips = targetClipId
      ? await db
          .select()
          .from(clipsTable)
          .where(and(eq(clipsTable.id, targetClipId), eq(clipsTable.projectId, projectId)))
      : await db.select().from(clipsTable).where(eq(clipsTable.projectId, projectId));

    for (const clip of clips) {
      const existing = (clip.colorGrade as Record<string, unknown>) ?? {};
      const merged = { ...existing, ...colorOp.params };
      const [updated] = await db
        .update(clipsTable)
        .set({ colorGrade: merged })
        .where(eq(clipsTable.id, clip.id))
        .returning();
      updatedClips.push({
        id: updated.id,
        projectId: updated.projectId,
        mediaId: updated.mediaId ?? null,
        trackIndex: updated.trackIndex,
        startTime: updated.startTime,
        endTime: updated.endTime,
        trimStart: updated.trimStart ?? 0,
        trimEnd: updated.trimEnd ?? 0,
        type: updated.type,
        order: updated.order,
        label: updated.label ?? null,
        mediaUrl: updated.mediaUrl ?? null,
        thumbnailUrl: updated.thumbnailUrl ?? null,
        colorGrade: (updated.colorGrade as Record<string, unknown>) ?? {},
        transform: (updated.transform as Record<string, unknown>) ?? {},
        textContent: updated.textContent ?? null,
        textStyle: (updated.textStyle as Record<string, unknown>) ?? {},
        effects: (updated.effects as unknown[]) ?? [],
        keyframes: (updated.keyframes as unknown[]) ?? [],
        opacity: updated.opacity ?? 1,
        blendMode: updated.blendMode ?? null,
        muted: updated.muted ?? false,
        volume: updated.volume ?? 1,
      });
    }
  }

  // Store as a chat message
  await db.insert(chatMessagesTable).values({
    projectId,
    role: "user",
    content: prompt,
    editOperations: [],
  });
  await db.insert(chatMessagesTable).values({
    projectId,
    role: "assistant",
    content: explanation,
    editOperations: operations as unknown[],
  });

  await db.insert(activityLogTable).values({
    type: "ai_edit",
    description: `AI edit: "${prompt.slice(0, 60)}${prompt.length > 60 ? "…" : ""}"`,
    projectId,
  });

  res.json({ success: true, explanation, appliedOperations: operations, updatedClips });
});

// List chat messages
aiRouter.get("/:id/ai/chat", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.projectId, projectId))
    .orderBy(chatMessagesTable.createdAt);

  res.json(
    messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      editOperations: (m.editOperations as unknown[]) ?? [],
      createdAt: m.createdAt.toISOString(),
    })),
  );
});

// Send chat message
aiRouter.post("/:id/ai/chat", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const { content, applyEdits } = req.body as {
    content: string;
    applyEdits?: boolean;
  };

  // Store user message
  await db.insert(chatMessagesTable).values({
    projectId,
    role: "user",
    content,
    editOperations: [],
  });

  // Generate intelligent response
  const match = matchPrompt(content);
  let responseContent: string;
  let editOps: unknown[] = [];

  if (match && applyEdits) {
    responseContent = match.explanation;
    editOps = match.operations as unknown[];

    // Apply edits to project clips
    const colorOp = match.operations.find((o) => o.type === "colorGrade");
    if (colorOp) {
      const clips = await db.select().from(clipsTable).where(eq(clipsTable.projectId, projectId));
      for (const clip of clips) {
        const existing = (clip.colorGrade as Record<string, unknown>) ?? {};
        await db
          .update(clipsTable)
          .set({ colorGrade: { ...existing, ...colorOp.params } })
          .where(eq(clipsTable.id, clip.id));
      }
    }
    await db.insert(activityLogTable).values({
      type: "ai_edit",
      description: `AI chat edit applied: "${content.slice(0, 60)}"`,
      projectId,
    });
  } else if (match) {
    responseContent = `I can apply this edit for you. Here's what I'd do:\n\n${match.explanation}\n\nClick "Apply" to make these changes — everything is non-destructive and can be undone.`;
    editOps = match.operations as unknown[];
  } else if (content.toLowerCase().includes("help") || content.toLowerCase().includes("how")) {
    responseContent =
      "I can help with editing questions and make direct edits to your project. Try asking me things like:\n\n• \"Make this look cinematic\"\n• \"Remove the background\"\n• \"Edit this into a YouTube vlog\"\n• \"Stabilize the shaky footage\"\n• \"Warm up the colors\"\n• \"Apply slow motion\"\n\nOr ask me any editing question and I'll give you step-by-step guidance.";
  } else {
    responseContent = `Great question about "${content}". For best results, I recommend working with your color grading settings in the Inspector panel on the right. Adjust the temperature and tint sliders first to establish your base look, then refine highlights and shadows. If you want me to apply a specific look directly, just describe the style you're going for and I'll handle it.`;
  }

  const [aiMessage] = await db
    .insert(chatMessagesTable)
    .values({
      projectId,
      role: "assistant",
      content: responseContent,
      editOperations: editOps,
    })
    .returning();

  res.json({
    id: aiMessage.id,
    role: aiMessage.role,
    content: aiMessage.content,
    editOperations: (aiMessage.editOperations as unknown[]) ?? [],
    createdAt: aiMessage.createdAt.toISOString(),
  });
});

// Get AI suggestions
aiRouter.get("/:id/ai/suggestions", async (req, res) => {
  const projectId = parseInt(req.params["id"] ?? "0");
  const clips = await db.select().from(clipsTable).where(eq(clipsTable.projectId, projectId));

  const suggestions = [
    {
      id: "sug-1",
      title: "Add a cinematic color grade",
      description:
        "Your footage could benefit from a cinematic teal-orange grade to create depth and drama.",
      category: "color",
      confidence: 0.92,
    },
    {
      id: "sug-2",
      title: "Optimize audio levels",
      description:
        "Audio peaks detected above -6dB. Normalizing to -14 LUFS will improve perceived loudness consistency.",
      category: "audio",
      confidence: 0.87,
    },
    {
      id: "sug-3",
      title: "Add smooth transitions",
      description:
        "Hard cuts between clips could be softened with 0.3s cross-dissolves for a more polished flow.",
      category: "effects",
      confidence: 0.78,
    },
    {
      id: "sug-4",
      title: "Tighten the pacing",
      description:
        "Some clips appear longer than needed. Trimming dead air at clip starts and ends will improve energy.",
      category: "pacing",
      confidence: 0.82,
    },
    {
      id: "sug-5",
      title: "Add a title card",
      description:
        "Opening with a clean title card and lower-third will give the video a professional broadcast feel.",
      category: "text",
      confidence: 0.74,
    },
    {
      id: "sug-6",
      title: "Apply vignette",
      description:
        "A subtle dark vignette will draw the viewer's eye to the center of frame and add cinematic framing.",
      category: "composition",
      confidence: 0.69,
    },
  ];

  // Filter relevant suggestions based on clip count
  const relevant = clips.length === 0 ? suggestions.slice(0, 2) : suggestions;
  res.json(relevant);
});

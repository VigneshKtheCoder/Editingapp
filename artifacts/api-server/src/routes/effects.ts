import { Router } from "express";

export const effectsRouter = Router();

// Built-in effects catalogue
const EFFECTS = [
  // Color
  {
    id: "cinematic-lut",
    name: "Cinematic",
    category: "color",
    description: "Desaturated shadows, lifted blacks, warm highlights — cinematic film look",
    thumbnailUrl: null,
    params: [
      { key: "intensity", label: "Intensity", type: "number", min: 0, max: 1, default: 0.8 },
      { key: "warmth", label: "Warmth", type: "number", min: -1, max: 1, default: 0.2 },
    ],
  },
  {
    id: "vintage",
    name: "Vintage",
    category: "color",
    description: "Faded, warm, analog film aesthetic",
    thumbnailUrl: null,
    params: [
      { key: "intensity", label: "Intensity", type: "number", min: 0, max: 1, default: 0.7 },
      { key: "fade", label: "Fade", type: "number", min: 0, max: 1, default: 0.3 },
    ],
  },
  {
    id: "bw-classic",
    name: "Black & White",
    category: "color",
    description: "Classic desaturated monochrome with luminance mixing",
    thumbnailUrl: null,
    params: [
      { key: "contrast", label: "Contrast", type: "number", min: -1, max: 1, default: 0.1 },
      { key: "grain", label: "Grain", type: "number", min: 0, max: 1, default: 0 },
    ],
  },
  {
    id: "teal-orange",
    name: "Teal & Orange",
    category: "color",
    description: "Hollywood blockbuster teal-orange complementary color grade",
    thumbnailUrl: null,
    params: [
      { key: "intensity", label: "Intensity", type: "number", min: 0, max: 1, default: 0.6 },
    ],
  },
  {
    id: "bleach-bypass",
    name: "Bleach Bypass",
    category: "color",
    description: "High contrast, desaturated, gritty look used in thrillers",
    thumbnailUrl: null,
    params: [
      { key: "intensity", label: "Intensity", type: "number", min: 0, max: 1, default: 0.5 },
    ],
  },
  // Filters
  {
    id: "blur-gaussian",
    name: "Gaussian Blur",
    category: "filter",
    description: "Smooth Gaussian blur for defocus or dreamy effects",
    thumbnailUrl: null,
    params: [
      { key: "radius", label: "Radius", type: "number", min: 0, max: 50, default: 5 },
    ],
  },
  {
    id: "sharpen",
    name: "Sharpen",
    category: "filter",
    description: "Enhance edge definition and fine detail",
    thumbnailUrl: null,
    params: [
      { key: "amount", label: "Amount", type: "number", min: 0, max: 3, default: 0.5 },
    ],
  },
  {
    id: "vignette",
    name: "Vignette",
    category: "filter",
    description: "Dark or light edge vignette to draw focus to center",
    thumbnailUrl: null,
    params: [
      { key: "intensity", label: "Intensity", type: "number", min: -1, max: 1, default: -0.5 },
      { key: "size", label: "Size", type: "number", min: 0, max: 1, default: 0.7 },
    ],
  },
  {
    id: "film-grain",
    name: "Film Grain",
    category: "filter",
    description: "Realistic analog film grain texture",
    thumbnailUrl: null,
    params: [
      { key: "amount", label: "Amount", type: "number", min: 0, max: 1, default: 0.3 },
      { key: "size", label: "Size", type: "number", min: 1, max: 5, default: 1.5 },
    ],
  },
  // Transitions
  {
    id: "fade",
    name: "Fade",
    category: "transition",
    description: "Smooth fade to black / fade in",
    thumbnailUrl: null,
    params: [
      { key: "duration", label: "Duration (s)", type: "number", min: 0.1, max: 3, default: 0.5 },
    ],
  },
  {
    id: "cross-dissolve",
    name: "Cross Dissolve",
    category: "transition",
    description: "Classic overlap dissolve between clips",
    thumbnailUrl: null,
    params: [
      { key: "duration", label: "Duration (s)", type: "number", min: 0.1, max: 3, default: 0.75 },
    ],
  },
  {
    id: "wipe-left",
    name: "Wipe Left",
    category: "transition",
    description: "Directional wipe transition from right to left",
    thumbnailUrl: null,
    params: [
      { key: "duration", label: "Duration (s)", type: "number", min: 0.1, max: 2, default: 0.5 },
      { key: "softness", label: "Softness", type: "number", min: 0, max: 1, default: 0.1 },
    ],
  },
  {
    id: "zoom-blur",
    name: "Zoom Blur",
    category: "transition",
    description: "Dynamic zoom blur transition for energetic cuts",
    thumbnailUrl: null,
    params: [
      { key: "duration", label: "Duration (s)", type: "number", min: 0.1, max: 1, default: 0.3 },
    ],
  },
  // Motion
  {
    id: "ken-burns",
    name: "Ken Burns",
    category: "motion",
    description: "Slow zoom + pan effect for photos",
    thumbnailUrl: null,
    params: [
      { key: "scale", label: "Scale", type: "number", min: 1, max: 1.5, default: 1.15 },
      { key: "direction", label: "Direction", type: "string", min: null, max: null, default: "in" },
    ],
  },
  {
    id: "stabilize",
    name: "Stabilize",
    category: "motion",
    description: "Warp stabilizer to reduce camera shake",
    thumbnailUrl: null,
    params: [
      { key: "smoothness", label: "Smoothness", type: "number", min: 0, max: 1, default: 0.5 },
    ],
  },
  // Text
  {
    id: "lower-third",
    name: "Lower Third",
    category: "text",
    description: "Professional lower-third title graphic",
    thumbnailUrl: null,
    params: [
      { key: "style", label: "Style", type: "string", min: null, max: null, default: "minimal" },
      { key: "color", label: "Color", type: "color", min: null, max: null, default: "#00d4ff" },
    ],
  },
  {
    id: "title-card",
    name: "Title Card",
    category: "text",
    description: "Full-frame title with animated entrance",
    thumbnailUrl: null,
    params: [
      { key: "animation", label: "Animation", type: "string", min: null, max: null, default: "fade-up" },
    ],
  },
  // Audio
  {
    id: "eq",
    name: "Equalizer",
    category: "audio",
    description: "Multi-band equalizer for frequency shaping",
    thumbnailUrl: null,
    params: [
      { key: "bass", label: "Bass", type: "number", min: -12, max: 12, default: 0 },
      { key: "mid", label: "Mid", type: "number", min: -12, max: 12, default: 0 },
      { key: "treble", label: "Treble", type: "number", min: -12, max: 12, default: 0 },
    ],
  },
  {
    id: "noise-reduction",
    name: "Noise Reduction",
    category: "audio",
    description: "Remove background hiss, hum, and room noise",
    thumbnailUrl: null,
    params: [
      { key: "amount", label: "Amount", type: "number", min: 0, max: 1, default: 0.6 },
    ],
  },
  {
    id: "reverb",
    name: "Reverb",
    category: "audio",
    description: "Add space and depth to audio",
    thumbnailUrl: null,
    params: [
      { key: "room", label: "Room Size", type: "number", min: 0, max: 1, default: 0.3 },
      { key: "mix", label: "Wet/Dry Mix", type: "number", min: 0, max: 1, default: 0.2 },
    ],
  },
];

effectsRouter.get("/", (req, res) => {
  const category = req.query["category"] as string | undefined;
  if (category && category !== "all") {
    res.json(EFFECTS.filter((e) => e.category === category));
  } else {
    res.json(EFFECTS);
  }
});

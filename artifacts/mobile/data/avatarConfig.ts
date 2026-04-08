/**
 * avatarConfig.ts
 * Single source of truth for all avatar preset definitions.
 * All customization is driven by selecting indices into these arrays.
 * No freeform geometry generation — every value is predefined here.
 */

// ─── Head Presets ─────────────────────────────────────────────────────────────
// 5 fixed face shapes. rx/ry = head ellipse radii.
// jawRx = jaw ellipse half-width, chinOffset = chin pinch from center.

export interface HeadPreset {
  id: number;
  name: string;
  rx: number;
  ry: number;
  jawRx: number;
  chinOffset: number; // how much chin narrows below jaw mid
}

export const HEAD_PRESETS: HeadPreset[] = [
  { id: 0, name: "Round",   rx: 38, ry: 38, jawRx: 33, chinOffset: 3 },
  { id: 1, name: "Oval",    rx: 36, ry: 43, jawRx: 28, chinOffset: 2 },
  { id: 2, name: "Square",  rx: 40, ry: 40, jawRx: 39, chinOffset: 0 },
  { id: 3, name: "Heart",   rx: 39, ry: 42, jawRx: 23, chinOffset: 4 },
  { id: 4, name: "Diamond", rx: 33, ry: 44, jawRx: 25, chinOffset: 3 },
];

// ─── Body Presets ─────────────────────────────────────────────────────────────
// 3 fixed body types, each with gender-specific proportions.

export interface BodyGeo {
  shHW: number;       // shoulder half-width
  waistHW: number;    // waist half-width
  hipHW: number;      // hip half-width
  thighHW: number;    // thigh half-width
  calfHW: number;     // calf half-width
  upperArmW: number;  // upper arm half-width
  foreArmW: number;   // forearm half-width
}

export interface BodyPreset {
  id: number;
  name: string;
  masculine: BodyGeo;
  neutral: BodyGeo;
  feminine: BodyGeo;
}

export const BODY_PRESETS: BodyPreset[] = [
  {
    // Lean: very narrow, long limbs — differences obvious at a glance
    id: 0, name: "Lean",
    masculine: { shHW: 26, waistHW: 16, hipHW: 21, thighHW: 8,  calfHW: 6,  upperArmW: 8,  foreArmW: 6  },
    neutral:   { shHW: 23, waistHW: 14, hipHW: 23, thighHW: 8,  calfHW: 6,  upperArmW: 7,  foreArmW: 5  },
    feminine:  { shHW: 22, waistHW: 13, hipHW: 26, thighHW: 9,  calfHW: 6,  upperArmW: 7,  foreArmW: 5  },
  },
  {
    // Athletic: wide shoulders + dramatically narrow waist = strong V-taper
    id: 1, name: "Athletic",
    masculine: { shHW: 50, waistHW: 20, hipHW: 28, thighHW: 14, calfHW: 10, upperArmW: 18, foreArmW: 13 },
    neutral:   { shHW: 42, waistHW: 18, hipHW: 33, thighHW: 14, calfHW: 10, upperArmW: 14, foreArmW: 10 },
    feminine:  { shHW: 38, waistHW: 16, hipHW: 40, thighHW: 15, calfHW: 10, upperArmW: 12, foreArmW: 9  },
  },
  {
    // Stocky: wide everywhere — barrel-chested, thick limbs
    id: 2, name: "Stocky",
    masculine: { shHW: 62, waistHW: 50, hipHW: 48, thighHW: 21, calfHW: 15, upperArmW: 26, foreArmW: 19 },
    neutral:   { shHW: 54, waistHW: 42, hipHW: 50, thighHW: 21, calfHW: 15, upperArmW: 21, foreArmW: 15 },
    feminine:  { shHW: 50, waistHW: 38, hipHW: 54, thighHW: 22, calfHW: 15, upperArmW: 18, foreArmW: 13 },
  },
];

// ─── Hair Presets ─────────────────────────────────────────────────────────────
// Fixed list of hairstyles. back/front flags indicate which layers exist.

export interface HairPreset {
  id: number;
  name: string;
  hasBack: boolean;   // renders behind head
  hasFront: boolean;  // renders over forehead
  compatGenders: Array<"masculine" | "feminine" | "neutral">;
}

export const HAIR_PRESETS: HairPreset[] = [
  { id: 0, name: "Buzz Cut",   hasBack: false, hasFront: true,  compatGenders: ["masculine", "neutral", "feminine"] },
  { id: 1, name: "Short Crop", hasBack: false, hasFront: true,  compatGenders: ["masculine", "neutral", "feminine"] },
  { id: 2, name: "Medium",     hasBack: false, hasFront: true,  compatGenders: ["masculine", "neutral", "feminine"] },
  { id: 3, name: "Long",       hasBack: true,  hasFront: true,  compatGenders: ["feminine", "neutral", "masculine"] },
  { id: 4, name: "Curly",      hasBack: true,  hasFront: true,  compatGenders: ["masculine", "neutral", "feminine"] },
  { id: 5, name: "Braids",     hasBack: true,  hasFront: true,  compatGenders: ["feminine", "neutral"] },
  { id: 6, name: "Mohawk",     hasBack: false, hasFront: true,  compatGenders: ["masculine", "neutral"] },
  { id: 7, name: "Shaved",     hasBack: false, hasFront: false, compatGenders: ["masculine", "neutral", "feminine"] },
  { id: 8, name: "Bun",        hasBack: true,  hasFront: false, compatGenders: ["feminine", "neutral"] },
  { id: 9, name: "Ponytail",   hasBack: true,  hasFront: true,  compatGenders: ["feminine", "neutral"] },
];

// ─── Eye Presets ──────────────────────────────────────────────────────────────
// 4 fixed eye shapes (ellipse parameters).

export interface EyePreset {
  id: number;
  name: string;
  rx: number;
  ry: number;
}

export const EYE_PRESETS: EyePreset[] = [
  { id: 0, name: "Round",  rx: 9.5, ry: 7.0 },
  { id: 1, name: "Almond", rx: 9.0, ry: 5.5 },
  { id: 2, name: "Wide",   rx: 11,  ry: 7.5 },
  { id: 3, name: "Narrow", rx: 8.0, ry: 4.5 },
];

// ─── Eyebrow Presets ──────────────────────────────────────────────────────────
// 4 fixed brow styles (arch = Q-curve control offset, thickness = strokeWidth).

export interface EyebrowPreset {
  id: number;
  name: string;
  arch: number;       // control point Y offset (negative = arches up)
  thickness: number;  // stroke width
  widthRatio: number; // fraction of eye width
}

export const EYEBROW_PRESETS: EyebrowPreset[] = [
  { id: 0, name: "Natural", arch: -4, thickness: 2.2, widthRatio: 0.85 },
  { id: 1, name: "Arched",  arch: -8, thickness: 1.8, widthRatio: 0.80 },
  { id: 2, name: "Thick",   arch: -3, thickness: 3.2, widthRatio: 0.90 },
  { id: 3, name: "Thin",    arch: -6, thickness: 1.3, widthRatio: 0.75 },
];

// ─── Nose Presets ─────────────────────────────────────────────────────────────
// 3 fixed nose shapes.

export interface NosePreset {
  id: number;
  name: string;
  width: number;   // half-spread
  height: number;  // bridge length
}

export const NOSE_PRESETS: NosePreset[] = [
  { id: 0, name: "Button", width: 4,  height: 7  },
  { id: 1, name: "Slim",   width: 5,  height: 10 },
  { id: 2, name: "Wide",   width: 8,  height: 8  },
];

// ─── Mouth Presets ────────────────────────────────────────────────────────────
// 3 fixed mouth shapes.

export interface MouthPreset {
  id: number;
  name: string;
  width: number;  // half-spread
  curve: number;  // Q-curve control point Y offset
}

export const MOUTH_PRESETS: MouthPreset[] = [
  { id: 0, name: "Small",  width: 5,  curve: 4 },
  { id: 1, name: "Medium", width: 8,  curve: 5 },
  { id: 2, name: "Wide",   width: 11, curve: 4 },
];

// ─── Facial Hair Presets ──────────────────────────────────────────────────────
// 5 options (0 = none). Masculine only.

export const FACIAL_HAIR_PRESETS = [
  { id: 0, name: "None"      },
  { id: 1, name: "Stubble"   },
  { id: 2, name: "Mustache"  },
  { id: 3, name: "Goatee"    },
  { id: 4, name: "Full Beard" },
];

// ─── Outfit Presets ───────────────────────────────────────────────────────────
// Sport archetype-based outfit bundles.
// shortsLength: px from CROTCH_Y to shorts hem (0 = no shorts overlay)
// sleeveStyle: "none"=sleeveless tank, "cap"=small cap, "short"=normal, "long"
// bottomType: "briefs"|"short-shorts"|"shorts"|"long-shorts"
// equipment: what the figure holds in the right hand

export type CollarStyle    = "v" | "crew" | "tank" | "wide";
export type SleeveStyle    = "none" | "cap" | "short";
export type BottomType     = "briefs" | "short-shorts" | "shorts" | "long-shorts";
export type EquipmentType  = "none" | "bottle" | "dumbbell" | "basketball" | "goggles";

export interface OutfitPreset {
  id: number;
  name: string;
  archetype: string;
  collar: CollarStyle;
  sleeve: SleeveStyle;
  bottom: BottomType;
  hasStripes: boolean;
  hasNumber: boolean;
  equipment: EquipmentType;
  pantsColor: "gear" | "dark" | "black" | "skin";  // color of the shorts/pants fill
}

export const OUTFIT_PRESETS: OutfitPreset[] = [
  // 0 — Runner: sleeveless vest + short shorts + water bottle
  { id: 0, name: "Runner Vest",  archetype: "runner",  collar: "v",    sleeve: "none",  bottom: "short-shorts", hasStripes: true,  hasNumber: false, equipment: "bottle",     pantsColor: "dark"  },
  // 1 — Lifter: wide-neck tank + short shorts + dumbbell
  { id: 1, name: "Lifter Tank",  archetype: "lifter",  collar: "wide", sleeve: "none",  bottom: "short-shorts", hasStripes: false, hasNumber: false, equipment: "dumbbell",   pantsColor: "black" },
  // 2 — Court: crew jersey with number + long shorts + basketball
  { id: 2, name: "Court Jersey", archetype: "court",   collar: "crew", sleeve: "short", bottom: "long-shorts",  hasStripes: false, hasNumber: true,  equipment: "basketball", pantsColor: "dark"  },
  // 3 — Field: V-neck jersey + shorts + nothing
  { id: 3, name: "Field Jersey", archetype: "field",   collar: "v",    sleeve: "short", bottom: "shorts",       hasStripes: true,  hasNumber: true,  equipment: "none",       pantsColor: "dark"  },
  // 4 — CrossFit: crew compression + shorts
  { id: 4, name: "CrossFit Top", archetype: "hybrid",  collar: "crew", sleeve: "cap",   bottom: "shorts",       hasStripes: false, hasNumber: false, equipment: "none",       pantsColor: "gear"  },
  // 5 — Swimmer: wide-neck suit + briefs + goggles on head
  { id: 5, name: "Swim Top",     archetype: "swimmer", collar: "wide", sleeve: "none",  bottom: "briefs",       hasStripes: true,  hasNumber: false, equipment: "goggles",    pantsColor: "dark"  },
];

// ─── Background Presets ───────────────────────────────────────────────────────
// Stage backgrounds rendered behind the avatar.

export interface BackgroundPreset {
  id: number;
  name: string;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  { id: 0, name: "None"          },
  { id: 1, name: "Gym"           },
  { id: 2, name: "Track"         },
  { id: 3, name: "Court"         },
  { id: 4, name: "Ice Rink"      },
];

// ─── Color Palettes ───────────────────────────────────────────────────────────

export const SKIN_TONES_LIST = [
  "#FDDBB4", "#F5CBA7", "#F0C090", "#E8A87C",
  "#D4956A", "#C68642", "#B5703A", "#A0522D",
  "#7B3F00", "#5C2E00",
];

export const EYE_COLORS_LIST = [
  "#4A7AB5", "#2E6B2E", "#8B6914", "#5C4033",
  "#1A1A2E", "#6B8E9F", "#9B7B3D",
];

export const HAIR_COLORS_LIST = [
  "#0A0A0A", "#2C1810", "#3D2B1F", "#5C3D1E",
  "#7B4F2E", "#A67C52", "#C19A6B", "#D4B483",
  "#D4AF37", "#8B8B8B", "#C0C0C0", "#FF6B00",
  "#8B1A1A",
];

export const GEAR_COLORS_LIST = [
  "#FF6B00", "#1A2340", "#22C55E", "#EF4444",
  "#8B5CF6", "#3B82F6", "#000000", "#ECEFF1",
  "#D4AF37", "#EC4899", "#06B6D4", "#84CC16",
];

// ─── Default Avatar Config ────────────────────────────────────────────────────

export const DEFAULT_AVATAR_CONFIG = {
  gender: "masculine" as const,
  archetype: "runner" as const,
  headPreset: 1,
  bodyPreset: 1,
  hairPreset: 1,
  eyePreset: 0,
  eyebrowPreset: 0,
  nosePreset: 1,
  mouthPreset: 1,
  facialHair: 0,
  outfitPreset: 0,
  background: 0,
  skinTone: "#C68642",
  eyeColor: "#4A7AB5",
  hairColor: "#2C1810",
  gearColor: "#FF6B00",
  level: 1,
  xp: 0,
  state: "training" as const,
};

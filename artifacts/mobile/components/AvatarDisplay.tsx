/**
 * AvatarDisplay — renders the Momentum avatar by looking up all geometry
 * from preset definitions in data/avatarConfig.ts.
 * No freeform geometry generation — every shape is driven by a preset index.
 */
import React, { useEffect, useRef } from "react";
import { Animated, Easing, View, ViewStyle } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import {
  BODY_PRESETS,
  BodyGeo,
  EYE_PRESETS,
  EYEBROW_PRESETS,
  FACIAL_HAIR_PRESETS,
  HAIR_PRESETS,
  HEAD_PRESETS,
  MOUTH_PRESETS,
  NOSE_PRESETS,
  OUTFIT_PRESETS,
} from "@/data/avatarConfig";
import { Avatar, AvatarState } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

// ─── Re-export palette lists so builder can import them ──────────────────────
export {
  EYE_COLORS_LIST,
  GEAR_COLORS_LIST,
  HAIR_COLORS_LIST,
  SKIN_TONES_LIST,
} from "@/data/avatarConfig";
export { FACIAL_HAIR_PRESETS } from "@/data/avatarConfig";

// ─── State helpers ────────────────────────────────────────────────────────────

export function getAvatarStateColor(state: AvatarState, primary: string, gold: string) {
  switch (state) {
    case "peak":     return gold;
    case "training": return primary;
    case "recovery": return "#22C55E";
    case "comeback": return "#8B5CF6";
    case "offday":   return "#9CA3AF";
  }
}
export function getAvatarStateLabel(state: AvatarState): string {
  switch (state) {
    case "peak":     return "Peak Form";
    case "training": return "In Training";
    case "recovery": return "Recovery Mode";
    case "comeback": return "Getting Back";
    case "offday":   return "Off Day";
  }
}

// ─── Color utilities ──────────────────────────────────────────────────────────

function darken(hex: string, amount = 20): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, (n >> 16) - amount);
  const g = Math.max(0, ((n >> 8) & 0xff) - amount);
  const b = Math.max(0, (n & 0xff) - amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}
function lighten(hex: string, amount = 20): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, (n >> 16) + amount);
  const g = Math.min(255, ((n >> 8) & 0xff) + amount);
  const b = Math.min(255, (n & 0xff) + amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

// ─── SVG coordinate constants (fixed skeleton rig) ───────────────────────────
// All parts are anchored to this same coordinate system, ensuring all
// animations and meshes work across every body type.

const VB_W = 200;
const VB_H = 340;
const CX = 100;

// Head anchor (center of head ellipse)
const H_CY = 52;

// Derived head bounds — updated per HeadPreset at render time
// Neck
const NECK_HW = 11;

// Body landmarks (fixed skeleton positions)
const SH_Y    = 118;   // shoulder line
const WAIST_Y = SH_Y + 44;
const HIP_Y   = WAIST_Y + 18;
const CROTCH_Y = HIP_Y + 10;
const KNEE_Y   = CROTCH_Y + 52;
const ANKLE_Y  = KNEE_Y + 48;
const FOOT_Y   = ANKLE_Y + 10;

// Face feature positions relative to head center
const EYE_SEP  = 11;   // half-gap between eye centres
const BROW_GAP = 12;   // eyebrow Y above eye centre

// ─── Hair: back layer (behind head) ──────────────────────────────────────────

function HairBack({ preset, color, headRX, headRY, headTop, headBot }: {
  preset: number; color: string;
  headRX: number; headRY: number; headTop: number; headBot: number;
}) {
  const dark = darken(color, 22);

  switch (preset) {
    case 3: // Long — wide back panel extending below shoulders
      return (
        <G>
          <Path
            d={`M ${CX - headRX - 4} ${H_CY + 4} C ${CX - headRX - 14} ${SH_Y + 10} ${CX - headRX - 10} ${SH_Y + 38} ${CX - headRX} ${SH_Y + 68} L ${CX + headRX} ${SH_Y + 68} C ${CX + headRX + 10} ${SH_Y + 38} ${CX + headRX + 14} ${SH_Y + 10} ${CX + headRX + 4} ${H_CY + 4} A ${headRX + 6} ${headRY + 6} 0 0 0 ${CX - headRX - 4} ${H_CY + 4} Z`}
            fill={color}
          />
          <Path
            d={`M ${CX - 10} ${headBot - 4} C ${CX - 12} ${SH_Y + 18} ${CX - 10} ${SH_Y + 48} ${CX - 8} ${SH_Y + 70} L ${CX + 8} ${SH_Y + 70} C ${CX + 10} ${SH_Y + 48} ${CX + 12} ${SH_Y + 18} ${CX + 10} ${headBot - 4} Z`}
            fill={dark}
          />
        </G>
      );

    case 4: // Curly — large puff behind head
      return (
        <G>
          <Circle cx={CX - headRX + 2} cy={H_CY - 6} r={headRX - 3} fill={color} />
          <Circle cx={CX + headRX - 2} cy={H_CY - 6} r={headRX - 3} fill={color} />
          <Circle cx={CX} cy={H_CY - 22} r={headRX + 10} fill={color} />
        </G>
      );

    case 5: // Braids — back cap + braid strands
      return (
        <G>
          <Path
            d={`M ${CX - headRX} ${H_CY} A ${headRX + 4} ${headRY + 4} 0 0 1 ${CX + headRX} ${H_CY} L ${CX + headRX + 6} ${headTop + 4} A ${headRX + 8} ${headRY + 8} 0 0 0 ${CX - headRX - 6} ${headTop + 4} Z`}
            fill={color}
          />
          {[-18, -6, 6, 18].map((ox, i) => (
            <Path
              key={i}
              d={`M ${CX + ox} ${headBot - 4} C ${CX + ox - 3} ${SH_Y + 18} ${CX + ox + 3} ${SH_Y + 48} ${CX + ox} ${SH_Y + 62}`}
              stroke={i % 2 === 0 ? color : dark}
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </G>
      );

    case 8: // Bun — rounded mass at back/top of head
      return (
        <G>
          <Circle cx={CX} cy={headTop + 2} r={14} fill={color} />
          <Circle cx={CX} cy={headTop + 2} r={10} fill={dark} opacity={0.4} />
          {/* Bun wrap lines */}
          <Path d={`M ${CX - 8} ${headTop + 4} A 8 8 0 0 1 ${CX + 8} ${headTop + 4}`} stroke={dark} strokeWidth={1.5} fill="none" />
        </G>
      );

    case 9: // Ponytail — back hair + tail strand
      return (
        <G>
          <Path
            d={`M ${CX - headRX} ${H_CY - 4} A ${headRX + 2} ${headRY + 2} 0 0 1 ${CX + headRX} ${H_CY - 4} L ${CX + headRX + 4} ${headTop + 6} A ${headRX + 6} ${headRY + 4} 0 0 0 ${CX - headRX - 4} ${headTop + 6} Z`}
            fill={color}
          />
          {/* Tail band + strand */}
          <Rect x={CX - 5} y={headTop + 18} width={10} height={6} rx={3} fill={dark} />
          <Path
            d={`M ${CX} ${headTop + 24} C ${CX + 8} ${SH_Y} ${CX + 12} ${SH_Y + 18} ${CX + 4} ${SH_Y + 36}`}
            stroke={color}
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      );

    default:
      return null;
  }
}

// ─── Hair: front layer (bangs over head) ─────────────────────────────────────

function HairFront({ preset, color, headRX, headRY, headTop, headBot }: {
  preset: number; color: string;
  headRX: number; headRY: number; headTop: number; headBot: number;
}) {
  const dark = darken(color, 22);

  switch (preset) {
    case 0: // Buzz cut — tight cap, no bangs
      return (
        <Path
          d={`M ${CX - headRX + 2} ${H_CY - 2} A ${headRX} ${headRY + 4} 0 0 1 ${CX + headRX - 2} ${H_CY - 2} L ${CX + headRX + 2} ${headTop + 6} A ${headRX + 4} ${headRY + 2} 0 0 0 ${CX - headRX - 2} ${headTop + 6} Z`}
          fill={color}
        />
      );

    case 1: // Short crop — front fringe across forehead
      return (
        <G>
          <Path
            d={`M ${CX - headRX - 2} ${H_CY - 4} A ${headRX + 4} ${headRY + 6} 0 0 1 ${CX + headRX + 2} ${H_CY - 4} L ${CX + headRX + 4} ${headTop + 4} A ${headRX + 6} ${headRY + 4} 0 0 0 ${CX - headRX - 4} ${headTop + 4} Z`}
            fill={color}
          />
          <Path
            d={`M ${CX - headRX + 6} ${headTop + 22} Q ${CX} ${headTop + 12} ${CX + headRX - 6} ${headTop + 22}`}
            stroke={dark}
            strokeWidth={5.5}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      );

    case 2: // Medium — full bangs panel
      return (
        <G>
          <Path
            d={`M ${CX - headRX - 4} ${H_CY} A ${headRX + 6} ${headRY + 8} 0 0 1 ${CX + headRX + 4} ${H_CY} L ${CX + headRX + 6} ${headTop + 2} C ${CX + 20} ${headTop - 6} ${CX - 20} ${headTop - 6} ${CX - headRX - 6} ${headTop + 2} Z`}
            fill={color}
          />
          <Path
            d={`M ${CX - headRX - 2} ${H_CY + 2} C ${CX - headRX} ${H_CY - 8} ${CX - 12} ${headTop + 22} ${CX - 4} ${headTop + 26} Q ${CX + 4} ${headTop + 28} ${CX + 12} ${headTop + 24} C ${CX + headRX} ${headTop + 20} ${CX + headRX} ${H_CY - 6} ${CX + headRX + 2} ${H_CY + 2}`}
            fill={dark}
            opacity={0.88}
          />
        </G>
      );

    case 3: // Long — swept side bangs
      return (
        <G>
          <Path
            d={`M ${CX - headRX - 4} ${H_CY} A ${headRX + 6} ${headRY + 8} 0 0 1 ${CX + headRX + 4} ${H_CY} L ${CX + headRX + 8} ${headTop} C ${CX + 18} ${headTop - 8} ${CX - 18} ${headTop - 8} ${CX - headRX - 8} ${headTop} Z`}
            fill={color}
          />
          <Path
            d={`M ${CX - headRX + 2} ${H_CY - 2} C ${CX - headRX + 4} ${headTop + 18} ${CX - 8} ${headTop + 28} ${CX + 4} ${headTop + 30} C ${CX + 12} ${headTop + 32} ${CX + headRX - 4} ${headTop + 26} ${CX + headRX + 2} ${H_CY}`}
            fill={dark}
            opacity={0.82}
          />
          <Path d={`M ${CX - headRX - 4} ${H_CY + 6} C ${CX - headRX - 10} ${H_CY + 22} ${CX - headRX - 8} ${SH_Y + 4} ${CX - headRX - 2} ${SH_Y + 14}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Path d={`M ${CX + headRX + 4} ${H_CY + 6} C ${CX + headRX + 10} ${H_CY + 22} ${CX + headRX + 8} ${SH_Y + 4} ${CX + headRX + 2} ${SH_Y + 14}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
        </G>
      );

    case 4: // Curly / Afro — large round puff in front too
      return (
        <G>
          <Circle cx={CX} cy={H_CY - 22} r={headRX + 10} fill={color} />
          <Circle cx={CX} cy={H_CY - 30} r={headRX - 4} fill={dark} opacity={0.38} />
          <Circle cx={CX + 14} cy={H_CY - 16} r={headRX - 10} fill={lighten(color, 10)} opacity={0.28} />
        </G>
      );

    case 5: // Braids — bangs overlay
      return (
        <Path
          d={`M ${CX - headRX - 2} ${H_CY} C ${CX - headRX} ${H_CY - 6} ${CX - 10} ${headTop + 22} ${CX - 4} ${headTop + 26} L ${CX + 4} ${headTop + 26} C ${CX + 10} ${headTop + 22} ${CX + headRX} ${H_CY - 6} ${CX + headRX + 2} ${H_CY}`}
          fill={color}
        />
      );

    case 6: // Mohawk — central strip + shaved sides
      return (
        <G>
          <Path
            d={`M ${CX - 9} ${H_CY + 2} L ${CX - 14} ${headTop - 10} C ${CX - 8} ${headTop - 22} ${CX + 8} ${headTop - 22} ${CX + 14} ${headTop - 10} L ${CX + 9} ${H_CY + 2} Z`}
            fill={color}
          />
          <Path d={`M ${CX - 9} ${H_CY + 2} A ${headRX} ${headRY} 0 0 0 ${CX - headRX} ${H_CY} L ${CX - headRX + 4} ${headTop + 8} L ${CX - 10} ${headTop + 14} Z`} fill={dark} opacity={0.22} />
          <Path d={`M ${CX + 9} ${H_CY + 2} A ${headRX} ${headRY} 0 0 1 ${CX + headRX} ${H_CY} L ${CX + headRX - 4} ${headTop + 8} L ${CX + 10} ${headTop + 14} Z`} fill={dark} opacity={0.22} />
        </G>
      );

    case 9: // Ponytail — minimal front fringe
      return (
        <Path
          d={`M ${CX - headRX - 2} ${H_CY - 2} C ${CX - headRX} ${H_CY - 6} ${CX - 8} ${headTop + 20} ${CX - 2} ${headTop + 24} L ${CX + 2} ${headTop + 24} C ${CX + 8} ${headTop + 20} ${CX + headRX} ${H_CY - 6} ${CX + headRX + 2} ${H_CY - 2}`}
          fill={color}
        />
      );

    case 7: // Shaved — faint stubble hint
    default:
      return (
        <Ellipse
          cx={CX}
          cy={headTop + 4}
          rx={headRX + 2}
          ry={6}
          fill={darken(color, 30)}
          opacity={0.18}
        />
      );
  }
}

// ─── Facial hair ──────────────────────────────────────────────────────────────

function FacialHair({ style, hairColor, mouthY, headBot, headRX }: {
  style: number; hairColor: string; mouthY: number; headBot: number; headRX: number;
}) {
  const jawY = headBot - 14;
  const chinY = headBot - 4;

  switch (style) {
    case 1: // Stubble — dot texture around jaw
      return (
        <G opacity={0.42}>
          {[-8, -4, 0, 4, 8].map((dx) => (
            <G key={dx}>
              <Circle cx={CX + dx}     cy={jawY + 2}  r={1}   fill={hairColor} />
              <Circle cx={CX + dx + 2} cy={jawY + 6}  r={1}   fill={hairColor} />
              <Circle cx={CX + dx - 2} cy={jawY + 10} r={1}   fill={hairColor} />
            </G>
          ))}
          {[-10, -6, -2, 2, 6, 10].map((dx) => (
            <Circle key={dx} cx={CX + dx} cy={jawY - 1} r={0.9} fill={hairColor} />
          ))}
        </G>
      );

    case 2: // Mustache
      return (
        <Path
          d={`M ${CX - 9} ${mouthY - 3} C ${CX - 7} ${mouthY - 7} ${CX - 2} ${mouthY - 6} ${CX} ${mouthY - 4} C ${CX + 2} ${mouthY - 6} ${CX + 7} ${mouthY - 7} ${CX + 9} ${mouthY - 3}`}
          fill={hairColor}
        />
      );

    case 3: // Goatee — mustache + chin patch
      return (
        <G>
          <Path
            d={`M ${CX - 9} ${mouthY - 3} C ${CX - 7} ${mouthY - 7} ${CX - 2} ${mouthY - 6} ${CX} ${mouthY - 4} C ${CX + 2} ${mouthY - 6} ${CX + 7} ${mouthY - 7} ${CX + 9} ${mouthY - 3}`}
            fill={hairColor}
          />
          <Ellipse cx={CX} cy={chinY + 2} rx={6} ry={5} fill={hairColor} />
          <Rect x={CX - 2} y={mouthY + 2} width={4} height={chinY - mouthY - 2} fill={hairColor} />
        </G>
      );

    case 4: // Full beard — frames entire lower face
      return (
        <Path
          d={`M ${CX - headRX + 6} ${H_CY + 16} C ${CX - headRX + 2} ${jawY} ${CX - 10} ${chinY + 4} ${CX} ${chinY + 6} C ${CX + 10} ${chinY + 4} ${CX + headRX - 2} ${jawY} ${CX + headRX - 6} ${H_CY + 16} C ${CX + headRX - 10} ${H_CY + 8} ${CX - headRX + 10} ${H_CY + 8} ${CX - headRX + 6} ${H_CY + 16} Z`}
          fill={hairColor}
          opacity={0.88}
        />
      );

    default:
      return null;
  }
}

// ─── Body: torso paths ────────────────────────────────────────────────────────

function torsoPath(geo: BodyGeo, isFem: boolean): string {
  const ls = CX - geo.shHW, rs = CX + geo.shHW;
  const lw = CX - geo.waistHW, rw = CX + geo.waistHW;
  const lh = CX - geo.hipHW, rh = CX + geo.hipHW;

  if (isFem) {
    return [
      `M ${ls} ${SH_Y}`,
      `C ${ls - 2} ${SH_Y + 16} ${lw - 2} ${WAIST_Y - 8} ${lw} ${WAIST_Y}`,
      `C ${lw} ${WAIST_Y + 10} ${lh + 2} ${HIP_Y - 8} ${lh} ${HIP_Y}`,
      `L ${rh} ${HIP_Y}`,
      `C ${rh - 2} ${HIP_Y - 8} ${rw} ${WAIST_Y + 10} ${rw} ${WAIST_Y}`,
      `C ${rw + 2} ${WAIST_Y - 8} ${rs + 2} ${SH_Y + 16} ${rs} ${SH_Y}`,
      `Z`,
    ].join(" ");
  } else {
    return [
      `M ${ls} ${SH_Y}`,
      `C ${ls - 2} ${WAIST_Y - 10} ${lw - 2} ${WAIST_Y} ${lw} ${WAIST_Y}`,
      `C ${lw} ${WAIST_Y + 6} ${lh + 2} ${HIP_Y - 4} ${lh} ${HIP_Y}`,
      `L ${rh} ${HIP_Y}`,
      `C ${rh - 2} ${HIP_Y - 4} ${rw} ${WAIST_Y + 6} ${rw} ${WAIST_Y}`,
      `C ${rw + 2} ${WAIST_Y} ${rs + 2} ${WAIST_Y - 10} ${rs} ${SH_Y}`,
      `Z`,
    ].join(" ");
  }
}

function legPath(geo: BodyGeo, side: "left" | "right"): string {
  const s = side === "left" ? -1 : 1;
  const hx = CX + s * geo.hipHW * 0.52;
  const tw = geo.thighHW;
  const cw = geo.calfHW;
  return [
    `M ${hx - tw} ${CROTCH_Y}`,
    `C ${hx - tw - 1} ${KNEE_Y - 12} ${hx - cw - 1} ${KNEE_Y} ${hx - cw} ${KNEE_Y}`,
    `C ${hx - cw + 1} ${KNEE_Y + 10} ${hx - cw + 1} ${ANKLE_Y - 4} ${hx - cw + 2} ${ANKLE_Y}`,
    `L ${hx + cw - 2} ${ANKLE_Y}`,
    `C ${hx + cw - 1} ${ANKLE_Y - 4} ${hx + cw - 1} ${KNEE_Y + 10} ${hx + cw} ${KNEE_Y}`,
    `C ${hx + cw + 1} ${KNEE_Y} ${hx + tw + 1} ${KNEE_Y - 12} ${hx + tw} ${CROTCH_Y}`,
    `Z`,
  ].join(" ");
}

// ─── Outfit collar ────────────────────────────────────────────────────────────

function OutfitCollar({ style, gear }: { style: string; gear: string }) {
  const dark = darken(gear, 18);
  switch (style) {
    case "v":
      return (
        <Path
          d={`M ${CX - 12} ${SH_Y} L ${CX} ${SH_Y + 20} L ${CX + 12} ${SH_Y}`}
          stroke={dark} strokeWidth={2.5} fill="none" strokeLinecap="round"
        />
      );
    case "wide":
      return (
        <Path
          d={`M ${CX - 18} ${SH_Y} Q ${CX} ${SH_Y + 8} ${CX + 18} ${SH_Y}`}
          stroke={dark} strokeWidth={3} fill="none" strokeLinecap="round"
        />
      );
    case "crew":
    default:
      return (
        <Path
          d={`M ${CX - 12} ${SH_Y} Q ${CX} ${SH_Y + 16} ${CX + 12} ${SH_Y} L ${CX + 10} ${SH_Y - 1} Q ${CX} ${SH_Y + 13} ${CX - 10} ${SH_Y - 1} Z`}
          fill={dark}
        />
      );
  }
}

// ─── Main SVG figure ──────────────────────────────────────────────────────────

function HumanSvgAvatar({ avatar }: { avatar: Avatar }) {
  // ── Look up presets ──────────────────────────────────────────────────────
  const head    = HEAD_PRESETS[Math.min(avatar.headPreset ?? 1, HEAD_PRESETS.length - 1)];
  const bodyP   = BODY_PRESETS[Math.min(avatar.bodyPreset ?? 1, BODY_PRESETS.length - 1)];
  const eyeP    = EYE_PRESETS[Math.min(avatar.eyePreset ?? 0, EYE_PRESETS.length - 1)];
  const browP   = EYEBROW_PRESETS[Math.min(avatar.eyebrowPreset ?? 0, EYEBROW_PRESETS.length - 1)];
  const noseP   = NOSE_PRESETS[Math.min(avatar.nosePreset ?? 1, NOSE_PRESETS.length - 1)];
  const mouthP  = MOUTH_PRESETS[Math.min(avatar.mouthPreset ?? 1, MOUTH_PRESETS.length - 1)];
  const hairP   = HAIR_PRESETS[Math.min(avatar.hairPreset ?? 1, HAIR_PRESETS.length - 1)];
  const outfitP = OUTFIT_PRESETS[Math.min(avatar.outfitPreset ?? 0, OUTFIT_PRESETS.length - 1)];

  const isFem = avatar.gender === "feminine";
  const geo: BodyGeo = isFem ? bodyP.feminine : bodyP.masculine;

  // ── Head geometry ────────────────────────────────────────────────────────
  const headRX = head.rx;
  const headRY = head.ry;
  const headTop = H_CY - headRY;
  const headBot = H_CY + headRY;

  // ── Face feature positions ───────────────────────────────────────────────
  const eyeY   = H_CY + 4;
  const noseY  = eyeY + 14;
  const mouthY = noseY + 10;
  const browY  = eyeY - BROW_GAP;

  // ── Colours ──────────────────────────────────────────────────────────────
  const skin     = avatar.skinTone;
  const skinDark = darken(skin, 14);
  const gear     = avatar.gearColor;
  const gearDark = darken(gear, 28);
  const pant     = gearDark;
  const shoe     = "#1c1c1c";
  const shoeMid  = "#333";

  const eyeRX  = eyeP.rx;
  const eyeRY  = eyeP.ry;
  const browW  = eyeRX * browP.widthRatio;
  const bustY  = SH_Y + 20;

  const facialHair = avatar.facialHair ?? 0;

  const NECK_TOP = headBot - 6;
  const NECK_BOT = NECK_TOP + 20;

  return (
    <Svg width={VB_W} height={VB_H} viewBox={`0 0 ${VB_W} ${VB_H}`}>
      <Defs>
        <RadialGradient id="skinGrad" cx="40%" cy="32%" r="60%">
          <Stop offset="0%" stopColor={lighten(skin, 18)} />
          <Stop offset="100%" stopColor={skin} />
        </RadialGradient>
        <RadialGradient id="gearGrad" cx="50%" cy="25%" r="75%">
          <Stop offset="0%" stopColor={lighten(gear, 12)} />
          <Stop offset="100%" stopColor={gear} />
        </RadialGradient>
      </Defs>

      {/* ── Back hair (behind everything) ── */}
      {hairP.hasBack && (
        <HairBack
          preset={avatar.hairPreset}
          color={avatar.hairColor}
          headRX={headRX} headRY={headRY}
          headTop={headTop} headBot={headBot}
        />
      )}

      {/* ── Legs ── */}
      <Path d={legPath(geo, "left")}  fill={pant} />
      <Path d={legPath(geo, "right")} fill={pant} />
      <Circle cx={CX - geo.hipHW * 0.52} cy={KNEE_Y} r={geo.calfHW + 1.5} fill={darken(pant, 12)} />
      <Circle cx={CX + geo.hipHW * 0.52} cy={KNEE_Y} r={geo.calfHW + 1.5} fill={darken(pant, 12)} />

      {/* ── Shoes ── */}
      {(["left", "right"] as const).map((side) => {
        const s = side === "left" ? -1 : 1;
        const ax = CX + s * geo.hipHW * 0.52;
        const sw = geo.calfHW * 1.8 + 4;
        const sx = side === "left" ? ax - sw * 0.65 : ax - sw * 0.35;
        return (
          <G key={side}>
            <Rect x={sx} y={ANKLE_Y + 1} width={sw} height={FOOT_Y - ANKLE_Y + 4} rx={5} fill={shoe} />
            <Rect x={sx} y={FOOT_Y + 3}  width={sw} height={3}                     rx={1.5} fill={shoeMid} />
          </G>
        );
      })}

      {/* ── Arms ── */}
      {(["left", "right"] as const).map((side) => {
        const s = side === "left" ? -1 : 1;
        const ax = CX + s * geo.shHW;
        const aw = geo.upperArmW;
        const fw = geo.foreArmW;
        const elbY  = SH_Y + 36;
        const handY = elbY + 34;
        return (
          <G key={side}>
            <Path
              d={[`M ${ax + s * 2} ${SH_Y + 4}`,`C ${ax + s * (aw + 2)} ${SH_Y + 8} ${ax + s * (aw + 4)} ${elbY - 10} ${ax + s * aw} ${elbY}`,`L ${ax - s * 2} ${elbY}`,`C ${ax - s * 2} ${elbY - 10} ${ax - s * 2} ${SH_Y + 10} ${ax - s * 2} ${SH_Y + 4}`,`Z`].join(" ")}
              fill={gear}
            />
            {outfitP.hasStripes && (
              <Path
                d={`M ${ax + s * (aw * 0.4)} ${SH_Y + 6} L ${ax + s * (aw * 0.4)} ${elbY - 6}`}
                stroke="rgba(255,255,255,0.18)" strokeWidth={2.5}
              />
            )}
            <Path
              d={[`M ${ax + s * (aw - 1)} ${elbY}`,`C ${ax + s * fw} ${elbY + 10} ${ax + s * fw} ${handY - 6} ${ax + s * (fw - 2)} ${handY}`,`L ${ax - s * 2} ${handY}`,`C ${ax - s * 3} ${handY - 6} ${ax - s * 3} ${elbY + 10} ${ax - s * 2} ${elbY}`,`Z`].join(" ")}
              fill={skin}
            />
            <Ellipse cx={ax + s * (fw * 0.5 - 1)} cy={handY + 3} rx={fw * 0.7} ry={4} fill={skin} />
          </G>
        );
      })}

      {/* ── Torso ── */}
      <Path d={torsoPath(geo, isFem)} fill="url(#gearGrad)" />

      {/* Jersey center stripe */}
      <Path
        d={`M ${CX - 5} ${SH_Y} L ${CX - 5} ${HIP_Y} L ${CX + 5} ${HIP_Y} L ${CX + 5} ${SH_Y} Z`}
        fill="rgba(255,255,255,0.10)"
      />

      {/* Jersey number */}
      {outfitP.hasNumber && (
        <G>
          <Rect x={CX - 9} y={WAIST_Y - 22} width={18} height={14} rx={2} fill="rgba(255,255,255,0.15)" />
        </G>
      )}

      {/* Side stripes on torso */}
      {outfitP.hasStripes && (
        <G>
          <Path d={`M ${CX - geo.shHW + 8} ${SH_Y + 4} L ${CX - geo.waistHW + 4} ${WAIST_Y}`} stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
          <Path d={`M ${CX + geo.shHW - 8} ${SH_Y + 4} L ${CX + geo.waistHW - 4} ${WAIST_Y}`} stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
        </G>
      )}

      {/* Collar */}
      <OutfitCollar style={outfitP.collar} gear={gear} />

      {/* Shoulder seams */}
      <Path d={`M ${CX - geo.shHW} ${SH_Y} L ${CX - geo.shHW + 6} ${SH_Y + 20}`} stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} />
      <Path d={`M ${CX + geo.shHW} ${SH_Y} L ${CX + geo.shHW - 6} ${SH_Y + 20}`} stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} />

      {/* Feminine bust shading */}
      {isFem && (
        <G>
          <Path d={`M ${CX - 4} ${bustY} C ${CX - 14} ${bustY + 4} ${CX - 16} ${bustY + 14} ${CX - 8} ${bustY + 16} C ${CX - 2} ${bustY + 18} ${CX} ${bustY + 12} ${CX} ${bustY + 10}`} fill={gearDark} opacity={0.45} />
          <Path d={`M ${CX + 4} ${bustY} C ${CX + 14} ${bustY + 4} ${CX + 16} ${bustY + 14} ${CX + 8} ${bustY + 16} C ${CX + 2} ${bustY + 18} ${CX} ${bustY + 12} ${CX} ${bustY + 10}`} fill={gearDark} opacity={0.45} />
        </G>
      )}

      {/* ── Neck ── */}
      <Path
        d={`M ${CX - NECK_HW} ${NECK_TOP + 4} L ${CX - NECK_HW - 1} ${NECK_BOT} Q ${CX} ${NECK_BOT + 3} ${CX + NECK_HW + 1} ${NECK_BOT} L ${CX + NECK_HW} ${NECK_TOP + 4} Z`}
        fill={skin}
      />

      {/* ── Head ellipse (from HeadPreset) ── */}
      <Ellipse cx={CX} cy={H_CY} rx={headRX} ry={headRY} fill="url(#skinGrad)" />
      {/* Jaw shadow */}
      <Ellipse cx={CX} cy={headBot - 10} rx={headRX - 8} ry={8} fill={skinDark} opacity={0.16} />
      {/* Chin shape (per preset chinOffset) */}
      {head.chinOffset > 0 && (
        <Ellipse cx={CX} cy={headBot - 2} rx={headRX - head.chinOffset * 4} ry={head.chinOffset + 2} fill={skin} opacity={0.5} />
      )}

      {/* ── Ears ── */}
      <Ellipse cx={CX - headRX - 1} cy={H_CY + 6} rx={5} ry={7} fill={skin} stroke={skinDark} strokeWidth={0.6} />
      <Ellipse cx={CX + headRX + 1} cy={H_CY + 6} rx={5} ry={7} fill={skin} stroke={skinDark} strokeWidth={0.6} />

      {/* ── Eyebrows (from EyebrowPreset) ── */}
      <Path
        d={`M ${CX - EYE_SEP - browW + 2} ${browY} Q ${CX - EYE_SEP} ${browY + browP.arch} ${CX - EYE_SEP + browW - 2} ${browY}`}
        stroke={avatar.hairColor} strokeWidth={browP.thickness} fill="none" strokeLinecap="round"
      />
      <Path
        d={`M ${CX + EYE_SEP - browW + 2} ${browY} Q ${CX + EYE_SEP} ${browY + browP.arch} ${CX + EYE_SEP + browW - 2} ${browY}`}
        stroke={avatar.hairColor} strokeWidth={browP.thickness} fill="none" strokeLinecap="round"
      />

      {/* ── Eyes (from EyePreset) ── */}
      <Ellipse cx={CX - EYE_SEP} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="white" />
      <Ellipse cx={CX + EYE_SEP} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="white" />
      <Circle  cx={CX - EYE_SEP} cy={eyeY} r={eyeRY * 0.74} fill={avatar.eyeColor} />
      <Circle  cx={CX + EYE_SEP} cy={eyeY} r={eyeRY * 0.74} fill={avatar.eyeColor} />
      <Circle  cx={CX - EYE_SEP} cy={eyeY} r={eyeRY * 0.40} fill="#060606" />
      <Circle  cx={CX + EYE_SEP} cy={eyeY} r={eyeRY * 0.40} fill="#060606" />
      <Circle  cx={CX - EYE_SEP + 2.5} cy={eyeY - 2} r={1.6} fill="rgba(255,255,255,0.88)" />
      <Circle  cx={CX + EYE_SEP + 2.5} cy={eyeY - 2} r={1.6} fill="rgba(255,255,255,0.88)" />
      <Ellipse cx={CX - EYE_SEP} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="none" stroke={skinDark} strokeWidth={0.9} />
      <Ellipse cx={CX + EYE_SEP} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="none" stroke={skinDark} strokeWidth={0.9} />

      {/* Feminine eyelashes */}
      {isFem && [-7, -4, -1, 2, 5, 8].map((dx, i) => (
        <G key={i}>
          <Path d={`M ${CX - EYE_SEP + dx} ${eyeY - eyeRY + 0.5} L ${CX - EYE_SEP + dx - 0.5} ${eyeY - eyeRY - 3}`} stroke={avatar.hairColor} strokeWidth={1.1} strokeLinecap="round" />
          <Path d={`M ${CX + EYE_SEP + dx} ${eyeY - eyeRY + 0.5} L ${CX + EYE_SEP + dx - 0.5} ${eyeY - eyeRY - 3}`} stroke={avatar.hairColor} strokeWidth={1.1} strokeLinecap="round" />
        </G>
      ))}

      {/* Cheek blush (feminine) */}
      {isFem && (
        <G>
          <Ellipse cx={CX - EYE_SEP - 5} cy={eyeY + 10} rx={7} ry={4.5} fill="rgba(255,100,100,0.13)" />
          <Ellipse cx={CX + EYE_SEP + 5} cy={eyeY + 10} rx={7} ry={4.5} fill="rgba(255,100,100,0.13)" />
        </G>
      )}

      {/* ── Nose (from NosePreset) ── */}
      <Path
        d={`M ${CX - noseP.width} ${noseY - noseP.height} C ${CX - noseP.width - 2} ${noseY} ${CX - noseP.width - 1} ${noseY + 2} ${CX} ${noseY + 2} C ${CX + noseP.width + 1} ${noseY + 2} ${CX + noseP.width + 2} ${noseY} ${CX + noseP.width} ${noseY - noseP.height}`}
        stroke={skinDark} strokeWidth={1.2} fill="none" strokeLinecap="round"
      />
      <Circle cx={CX - noseP.width} cy={noseY + 1} r={1.1} fill={skinDark} opacity={0.45} />
      <Circle cx={CX + noseP.width} cy={noseY + 1} r={1.1} fill={skinDark} opacity={0.45} />

      {/* ── Mouth (from MouthPreset) ── */}
      {isFem ? (
        <G>
          <Path d={`M ${CX - mouthP.width} ${mouthY} Q ${CX} ${mouthY + mouthP.curve} ${CX + mouthP.width} ${mouthY}`} stroke={skinDark} strokeWidth={1.4} fill="none" strokeLinecap="round" />
          <Path d={`M ${CX - mouthP.width + 2} ${mouthY + 1} Q ${CX} ${mouthY + mouthP.curve - 1} ${CX + mouthP.width - 2} ${mouthY + 1}`} stroke="rgba(180,80,80,0.32)" strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      ) : (
        <Path d={`M ${CX - mouthP.width} ${mouthY} Q ${CX} ${mouthY + mouthP.curve} ${CX + mouthP.width} ${mouthY}`} stroke={skinDark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      )}

      {/* ── Facial hair (masculine) ── */}
      {!isFem && facialHair > 0 && (
        <FacialHair
          style={facialHair}
          hairColor={avatar.hairColor}
          mouthY={mouthY}
          headBot={headBot}
          headRX={headRX}
        />
      )}

      {/* ── Front hair (over head) ── */}
      {hairP.hasFront && (
        <HairFront
          preset={avatar.hairPreset}
          color={avatar.hairColor}
          headRX={headRX} headRY={headRY}
          headTop={headTop} headBot={headBot}
        />
      )}
    </Svg>
  );
}

// ─── Animated display wrapper ─────────────────────────────────────────────────

interface AvatarDisplayProps {
  avatar: Avatar;
  size?: "small" | "medium" | "large";
  style?: ViewStyle;
  animated?: boolean;
}

export function AvatarDisplay({
  avatar,
  size = "medium",
  style,
  animated: doAnimate = true,
}: AvatarDisplayProps) {
  const colors = useColors();
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const glowAnim   = useRef(new Animated.Value(0)).current;

  const wMap = { small: 65, medium: 150, large: 220 };
  const px = wMap[size];
  const pH = (px * VB_H) / VB_W;

  useEffect(() => {
    if (!doAnimate) return;
    const dur = avatar.state === "peak" ? 520 : avatar.state === "training" ? 720 : 1100;
    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    bounce.start();

    let glow: Animated.CompositeAnimation | null = null;
    if (avatar.state === "peak") {
      glow = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      );
      glow.start();
    }
    return () => { bounce.stop(); glow?.stop(); };
  }, [avatar.state, doAnimate]);

  const translateY  = bounceAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.38] });
  const glowColor   = getAvatarStateColor(avatar.state, colors.orange, colors.gold);

  return (
    <View style={[{ width: px, height: pH, alignItems: "center", overflow: "visible" }, style]}>
      {avatar.state === "peak" && (
        <Animated.View
          style={{
            position: "absolute",
            top: "10%",
            width: px * 0.85,
            height: px * 0.85,
            borderRadius: px * 0.425,
            backgroundColor: glowColor,
            opacity: glowOpacity,
            alignSelf: "center",
          }}
        />
      )}
      <Animated.View style={{ transform: [{ translateY }], width: px, height: pH }}>
        <HumanSvgAvatar avatar={avatar} />
      </Animated.View>
    </View>
  );
}

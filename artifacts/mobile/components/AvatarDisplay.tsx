/**
 * AvatarDisplay — Mii-inspired human athlete avatar rendered in SVG.
 * Big expressive head, hair with back + front-bang layers, beards for masculine,
 * gender-distinct hourglass vs V-taper bodies, animated bounce.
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

import { Avatar, AvatarState } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

// ─── Palette exports (used by builder) ───────────────────────────────────────

export const SKIN_TONES_LIST = [
  "#FDDBB4", "#F5CBA7", "#F0C090", "#E8A87C",
  "#D4956A", "#C68642", "#B5703A", "#A0522D",
  "#7B3F00", "#5C2E00", "#3D1C02",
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
  "#8B5CF6", "#3B82F6", "#000000", "#FFFFFF",
  "#D4AF37", "#EC4899", "#06B6D4", "#84CC16",
];

export const FACIAL_HAIR_NAMES = ["None", "Stubble", "Mustache", "Goatee", "Full Beard"];

// ─── State helpers ────────────────────────────────────────────────────────────

export function getAvatarStateColor(
  state: AvatarState,
  primary: string,
  gold: string
) {
  switch (state) {
    case "peak": return gold;
    case "training": return primary;
    case "recovery": return "#22C55E";
    case "comeback": return "#8B5CF6";
    case "offday": return "#9CA3AF";
  }
}

export function getAvatarStateLabel(state: AvatarState): string {
  switch (state) {
    case "peak": return "Peak Form";
    case "training": return "In Training";
    case "recovery": return "Recovery Mode";
    case "comeback": return "Getting Back";
    case "offday": return "Off Day";
  }
}

// ─── Colour utilities ─────────────────────────────────────────────────────────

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

// ─── SVG layout constants ─────────────────────────────────────────────────────

const VB_W = 200;
const VB_H = 340;
const CX = 100; // horizontal center

// Head (Mii-style — large and expressive)
const H_CY = 52;     // head center Y
const H_RX = 36;     // head half-width
const H_RY = 42;     // head half-height
const H_TOP = H_CY - H_RY; // = 10
const H_BOT = H_CY + H_RY; // = 94

// Face feature positions (relative to head)
const EYE_Y = H_CY + 4;    // eye center Y
const EYE_SEP = 11;          // half-gap between eyes
const NOSE_Y = H_CY + 18;
const MOUTH_Y = H_CY + 28;
const BROW_Y = EYE_Y - 12;

// Neck
const NECK_TOP = H_BOT - 6;
const NECK_BOT = NECK_TOP + 20;
const NECK_HW = 11;  // half-width

// Torso / body landmarks
const SH_Y = NECK_BOT + 2;   // shoulder top
const WAIST_Y = SH_Y + 44;
const HIP_Y = WAIST_Y + 18;
const CROTCH_Y = HIP_Y + 10;
const KNEE_Y = CROTCH_Y + 52;
const ANKLE_Y = KNEE_Y + 48;
const FOOT_Y = ANKLE_Y + 12;

// ─── Body geometry per build + gender ────────────────────────────────────────

interface BodyGeo {
  shHW: number;   // shoulder half-width
  waistHW: number;
  hipHW: number;
  thighHW: number;
  calfHW: number;
  upperArmW: number;
  foreArmW: number;
}

function getGeo(build: string, gender: string): BodyGeo {
  const f = gender === "feminine";
  const g: Record<string, BodyGeo> = {
    lean: {
      shHW: f ? 26 : 32, waistHW: f ? 16 : 18, hipHW: f ? 28 : 22,
      thighHW: f ? 10 : 9, calfHW: f ? 7 : 7, upperArmW: f ? 8 : 9, foreArmW: f ? 6 : 7,
    },
    athletic: {
      shHW: f ? 32 : 42, waistHW: f ? 19 : 25, hipHW: f ? 34 : 28,
      thighHW: f ? 13 : 13, calfHW: f ? 9 : 9, upperArmW: f ? 10 : 13, foreArmW: f ? 8 : 10,
    },
    stocky: {
      shHW: f ? 38 : 50, waistHW: f ? 26 : 34, hipHW: f ? 40 : 36,
      thighHW: f ? 16 : 16, calfHW: f ? 11 : 11, upperArmW: f ? 13 : 17, foreArmW: f ? 10 : 13,
    },
    broad: {
      shHW: f ? 44 : 58, waistHW: f ? 32 : 42, hipHW: f ? 46 : 42,
      thighHW: f ? 19 : 19, calfHW: f ? 13 : 13, upperArmW: f ? 16 : 21, foreArmW: f ? 12 : 16,
    },
  };
  return g[build] ?? g.athletic;
}

// ─── Body SVG paths ───────────────────────────────────────────────────────────

function torsoPath(geo: BodyGeo, isFem: boolean): string {
  const ls = CX - geo.shHW, rs = CX + geo.shHW;
  const lw = CX - geo.waistHW, rw = CX + geo.waistHW;
  const lh = CX - geo.hipHW, rh = CX + geo.hipHW;

  if (isFem) {
    // hourglass: wide shoulder → narrow waist → wide hip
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
    // V-taper: wide shoulders → narrow waist → medium hip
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

// ─── Hair (back layer — rendered behind head) ─────────────────────────────────

function HairBack({ style, color }: { style: number; color: string }) {
  const dark = darken(color, 20);
  switch (style) {
    case 3: // Long — big back panel
      return (
        <G>
          <Path
            d={`M ${CX - H_RX - 4} ${H_CY + 4} C ${CX - H_RX - 14} ${SH_Y + 10} ${CX - H_RX - 10} ${SH_Y + 40} ${CX - H_RX} ${SH_Y + 70} L ${CX + H_RX} ${SH_Y + 70} C ${CX + H_RX + 10} ${SH_Y + 40} ${CX + H_RX + 14} ${SH_Y + 10} ${CX + H_RX + 4} ${H_CY + 4} A ${H_RX + 6} ${H_RY + 6} 0 0 0 ${CX - H_RX - 4} ${H_CY + 4} Z`}
            fill={color}
          />
          <Path
            d={`M ${CX - 10} ${H_BOT - 4} C ${CX - 12} ${SH_Y + 20} ${CX - 10} ${SH_Y + 50} ${CX - 8} ${SH_Y + 72} L ${CX + 8} ${SH_Y + 72} C ${CX + 10} ${SH_Y + 50} ${CX + 12} ${SH_Y + 20} ${CX + 10} ${H_BOT - 4} Z`}
            fill={dark}
          />
        </G>
      );
    case 5: // Braids
      return (
        <G>
          <Path
            d={`M ${CX - H_RX} ${H_CY} A ${H_RX + 4} ${H_RY + 4} 0 0 1 ${CX + H_RX} ${H_CY} L ${CX + H_RX + 6} ${H_TOP + 4} A ${H_RX + 8} ${H_RY + 8} 0 0 0 ${CX - H_RX - 6} ${H_TOP + 4} Z`}
            fill={color}
          />
          {[-18, -6, 6, 18].map((ox, i) => (
            <Path
              key={i}
              d={`M ${CX + ox} ${H_BOT - 4} C ${CX + ox - 3} ${SH_Y + 20} ${CX + ox + 3} ${SH_Y + 50} ${CX + ox} ${SH_Y + 65}`}
              stroke={i % 2 === 0 ? color : dark}
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </G>
      );
    default:
      return null;
  }
}

// ─── Hair (front layer — bangs rendered over head) ─────────────────────────────

function HairFront({ style, color, isFem }: { style: number; color: string; isFem: boolean }) {
  const dark = darken(color, 20);
  const light = lighten(color, 10);

  switch (style) {
    case 0: // Buzz — tight cap, no bangs
      return (
        <Path
          d={`M ${CX - H_RX + 2} ${H_CY - 2} A ${H_RX} ${H_RY + 4} 0 0 1 ${CX + H_RX - 2} ${H_CY - 2} L ${CX + H_RX + 2} ${H_TOP + 6} A ${H_RX + 4} ${H_RY + 2} 0 0 0 ${CX - H_RX - 2} ${H_TOP + 6} Z`}
          fill={color}
        />
      );

    case 1: // Short crop — slight front fringe
      return (
        <G>
          <Path
            d={`M ${CX - H_RX - 2} ${H_CY - 4} A ${H_RX + 4} ${H_RY + 6} 0 0 1 ${CX + H_RX + 2} ${H_CY - 4} L ${CX + H_RX + 4} ${H_TOP + 4} A ${H_RX + 6} ${H_RY + 4} 0 0 0 ${CX - H_RX - 4} ${H_TOP + 4} Z`}
            fill={color}
          />
          {/* Slight fringe across forehead */}
          <Path
            d={`M ${CX - H_RX + 6} ${H_TOP + 22} Q ${CX} ${H_TOP + 14} ${CX + H_RX - 6} ${H_TOP + 22}`}
            stroke={dark}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      );

    case 2: // Medium — full bangs across forehead
      return (
        <G>
          <Path
            d={`M ${CX - H_RX - 4} ${H_CY} A ${H_RX + 6} ${H_RY + 8} 0 0 1 ${CX + H_RX + 4} ${H_CY} L ${CX + H_RX + 6} ${H_TOP + 2} C ${CX + 20} ${H_TOP - 6} ${CX - 20} ${H_TOP - 6} ${CX - H_RX - 6} ${H_TOP + 2} Z`}
            fill={color}
          />
          {/* Bangs panel — covers forehead */}
          <Path
            d={`M ${CX - H_RX - 2} ${H_CY + 2} C ${CX - H_RX} ${H_CY - 8} ${CX - 12} ${H_TOP + 22} ${CX - 4} ${H_TOP + 26} Q ${CX + 4} ${H_TOP + 28} ${CX + 12} ${H_TOP + 24} C ${CX + H_RX} ${H_TOP + 20} ${CX + H_RX} ${H_CY - 6} ${CX + H_RX + 2} ${H_CY + 2}`}
            fill={isFem ? light : dark}
            opacity={0.9}
          />
        </G>
      );

    case 3: // Long — swept side bangs over forehead
      return (
        <G>
          {/* Cap */}
          <Path
            d={`M ${CX - H_RX - 4} ${H_CY} A ${H_RX + 6} ${H_RY + 8} 0 0 1 ${CX + H_RX + 4} ${H_CY} L ${CX + H_RX + 8} ${H_TOP} C ${CX + 18} ${H_TOP - 8} ${CX - 18} ${H_TOP - 8} ${CX - H_RX - 8} ${H_TOP} Z`}
            fill={color}
          />
          {/* Swept bangs (off-center for style) */}
          <Path
            d={`M ${CX - H_RX + 2} ${H_CY - 2} C ${CX - H_RX + 4} ${H_TOP + 18} ${CX - 8} ${H_TOP + 28} ${CX + 4} ${H_TOP + 30} C ${CX + 12} ${H_TOP + 32} ${CX + H_RX - 4} ${H_TOP + 26} ${CX + H_RX + 2} ${H_CY}`}
            fill={dark}
            opacity={0.85}
          />
          {/* Side strands */}
          <Path
            d={`M ${CX - H_RX - 4} ${H_CY + 6} C ${CX - H_RX - 10} ${H_CY + 22} ${CX - H_RX - 8} ${SH_Y + 4} ${CX - H_RX - 2} ${SH_Y + 14}`}
            stroke={color}
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d={`M ${CX + H_RX + 4} ${H_CY + 6} C ${CX + H_RX + 10} ${H_CY + 22} ${CX + H_RX + 8} ${SH_Y + 4} ${CX + H_RX + 2} ${SH_Y + 14}`}
            stroke={color}
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      );

    case 4: // Curly / Afro
      return (
        <G>
          <Circle cx={CX} cy={H_CY - 22} r={H_RX + 10} fill={color} />
          <Circle cx={CX - H_RX + 2} cy={H_CY - 8} r={H_RX - 2} fill={color} />
          <Circle cx={CX + H_RX - 2} cy={H_CY - 8} r={H_RX - 2} fill={color} />
          <Circle cx={CX} cy={H_CY - 30} r={H_RX - 4} fill={dark} opacity={0.4} />
          <Circle cx={CX + 14} cy={H_CY - 16} r={H_RX - 10} fill={light} opacity={0.3} />
        </G>
      );

    case 5: // Braids — bangs over forehead
      return (
        <G>
          {/* Bangs across forehead */}
          <Path
            d={`M ${CX - H_RX - 2} ${H_CY} C ${CX - H_RX} ${H_CY - 6} ${CX - 10} ${H_TOP + 22} ${CX - 4} ${H_TOP + 26} L ${CX + 4} ${H_TOP + 26} C ${CX + 10} ${H_TOP + 22} ${CX + H_RX} ${H_CY - 6} ${CX + H_RX + 2} ${H_CY}`}
            fill={color}
          />
        </G>
      );

    case 6: // Mohawk
      return (
        <G>
          <Path
            d={`M ${CX - 9} ${H_CY + 2} L ${CX - 14} ${H_TOP - 10} C ${CX - 8} ${H_TOP - 22} ${CX + 8} ${H_TOP - 22} ${CX + 14} ${H_TOP - 10} L ${CX + 9} ${H_CY + 2} Z`}
            fill={color}
          />
          {/* Shaved sides */}
          <Path
            d={`M ${CX - 9} ${H_CY + 2} A ${H_RX} ${H_RY} 0 0 0 ${CX - H_RX} ${H_CY} L ${CX - H_RX + 4} ${H_TOP + 8} L ${CX - 10} ${H_TOP + 14} Z`}
            fill={darken(color, 50)}
            opacity={0.25}
          />
          <Path
            d={`M ${CX + 9} ${H_CY + 2} A ${H_RX} ${H_RY} 0 0 1 ${CX + H_RX} ${H_CY} L ${CX + H_RX - 4} ${H_TOP + 8} L ${CX + 10} ${H_TOP + 14} Z`}
            fill={darken(color, 50)}
            opacity={0.25}
          />
        </G>
      );

    case 7: // Shaved / bald — just a hint of stubble
    default:
      return (
        <Ellipse
          cx={CX}
          cy={H_TOP + 4}
          rx={H_RX + 2}
          ry={6}
          fill={darken(color, 30)}
          opacity={0.2}
        />
      );
  }
}

// ─── Face features ─────────────────────────────────────────────────────────────

function FaceFeatures({
  skinTone,
  eyeColor,
  hairColor,
  isFem,
  facialHair,
}: {
  skinTone: string;
  eyeColor: string;
  hairColor: string;
  isFem: boolean;
  facialHair: number;
}) {
  const shadow = darken(skinTone, 18);
  const eyeRX = isFem ? 9 : 8;
  const eyeRY = isFem ? 6.5 : 5.5;
  const browH = isFem ? 1.8 : 2.4;
  const browCurve = isFem ? -5 : -3; // arch height above eye

  return (
    <G>
      {/* ── Ears ── */}
      <Ellipse cx={CX - H_RX - 1} cy={H_CY + 6} rx={5} ry={7} fill={skinTone} stroke={shadow} strokeWidth={0.6} />
      <Ellipse cx={CX + H_RX + 1} cy={H_CY + 6} rx={5} ry={7} fill={skinTone} stroke={shadow} strokeWidth={0.6} />

      {/* ── Eyebrows ── */}
      <Path
        d={`M ${CX - EYE_SEP - eyeRX + 2} ${BROW_Y} Q ${CX - EYE_SEP} ${BROW_Y + browCurve} ${CX - EYE_SEP + eyeRX - 2} ${BROW_Y}`}
        stroke={hairColor} strokeWidth={browH} fill="none" strokeLinecap="round"
      />
      <Path
        d={`M ${CX + EYE_SEP - eyeRX + 2} ${BROW_Y} Q ${CX + EYE_SEP} ${BROW_Y + browCurve} ${CX + EYE_SEP + eyeRX - 2} ${BROW_Y}`}
        stroke={hairColor} strokeWidth={browH} fill="none" strokeLinecap="round"
      />

      {/* ── Eye whites ── */}
      <Ellipse cx={CX - EYE_SEP} cy={EYE_Y} rx={eyeRX} ry={eyeRY} fill="white" />
      <Ellipse cx={CX + EYE_SEP} cy={EYE_Y} rx={eyeRX} ry={eyeRY} fill="white" />

      {/* ── Iris ── */}
      <Circle cx={CX - EYE_SEP} cy={EYE_Y} r={eyeRY * 0.74} fill={eyeColor} />
      <Circle cx={CX + EYE_SEP} cy={EYE_Y} r={eyeRY * 0.74} fill={eyeColor} />

      {/* ── Pupil ── */}
      <Circle cx={CX - EYE_SEP} cy={EYE_Y} r={eyeRY * 0.40} fill="#060606" />
      <Circle cx={CX + EYE_SEP} cy={EYE_Y} r={eyeRY * 0.40} fill="#060606" />

      {/* ── Eye highlight ── */}
      <Circle cx={CX - EYE_SEP + 2.5} cy={EYE_Y - 2} r={1.6} fill="rgba(255,255,255,0.88)" />
      <Circle cx={CX + EYE_SEP + 2.5} cy={EYE_Y - 2} r={1.6} fill="rgba(255,255,255,0.88)" />

      {/* ── Eye outline ── */}
      <Ellipse cx={CX - EYE_SEP} cy={EYE_Y} rx={eyeRX} ry={eyeRY} fill="none" stroke={shadow} strokeWidth={0.9} />
      <Ellipse cx={CX + EYE_SEP} cy={EYE_Y} rx={eyeRX} ry={eyeRY} fill="none" stroke={shadow} strokeWidth={0.9} />

      {/* ── Eyelashes (feminine) ── */}
      {isFem && [-7, -4, -1, 2, 5, 8].map((dx, i) => (
        <G key={i}>
          <Path
            d={`M ${CX - EYE_SEP + dx} ${EYE_Y - eyeRY + 0.5} L ${CX - EYE_SEP + dx - 0.5} ${EYE_Y - eyeRY - 3}`}
            stroke={hairColor} strokeWidth={1.1} strokeLinecap="round"
          />
          <Path
            d={`M ${CX + EYE_SEP + dx} ${EYE_Y - eyeRY + 0.5} L ${CX + EYE_SEP + dx - 0.5} ${EYE_Y - eyeRY - 3}`}
            stroke={hairColor} strokeWidth={1.1} strokeLinecap="round"
          />
        </G>
      ))}

      {/* ── Nose ── */}
      <Path
        d={`M ${CX - 4} ${NOSE_Y - 6} C ${CX - 6} ${NOSE_Y} ${CX - 5} ${NOSE_Y + 2} ${CX} ${NOSE_Y + 2} C ${CX + 5} ${NOSE_Y + 2} ${CX + 6} ${NOSE_Y} ${CX + 4} ${NOSE_Y - 6}`}
        stroke={shadow} strokeWidth={1.3} fill="none" strokeLinecap="round"
      />
      {/* Nostrils */}
      <Circle cx={CX - 4} cy={NOSE_Y + 1} r={1.2} fill={shadow} opacity={0.5} />
      <Circle cx={CX + 4} cy={NOSE_Y + 1} r={1.2} fill={shadow} opacity={0.5} />

      {/* ── Mouth ── */}
      {isFem ? (
        <G>
          <Path
            d={`M ${CX - 7} ${MOUTH_Y} Q ${CX} ${MOUTH_Y + 5} ${CX + 7} ${MOUTH_Y}`}
            stroke={shadow} strokeWidth={1.4} fill="none" strokeLinecap="round"
          />
          {/* Lip colour hint */}
          <Path
            d={`M ${CX - 5} ${MOUTH_Y + 1} Q ${CX} ${MOUTH_Y + 4} ${CX + 5} ${MOUTH_Y + 1}`}
            stroke="rgba(180,80,80,0.35)" strokeWidth={2} fill="none" strokeLinecap="round"
          />
        </G>
      ) : (
        <Path
          d={`M ${CX - 7} ${MOUTH_Y} Q ${CX} ${MOUTH_Y + 4} ${CX + 7} ${MOUTH_Y}`}
          stroke={shadow} strokeWidth={1.6} fill="none" strokeLinecap="round"
        />
      )}

      {/* ── Cheek blush (feminine) ── */}
      {isFem && (
        <G>
          <Ellipse cx={CX - EYE_SEP - 5} cy={EYE_Y + 10} rx={7} ry={4.5} fill="rgba(255,100,100,0.14)" />
          <Ellipse cx={CX + EYE_SEP + 5} cy={EYE_Y + 10} rx={7} ry={4.5} fill="rgba(255,100,100,0.14)" />
        </G>
      )}

      {/* ── Facial hair (masculine) ── */}
      {!isFem && facialHair > 0 && (
        <FacialHair style={facialHair} skinTone={skinTone} hairColor={hairColor} />
      )}
    </G>
  );
}

// ─── Facial hair ──────────────────────────────────────────────────────────────

function FacialHair({ style, skinTone, hairColor }: { style: number; skinTone: string; hairColor: string }) {
  const stubbleColor = darken(hairColor, 0);
  const jawY = H_BOT - 16;
  const chinY = H_BOT - 6;

  switch (style) {
    case 1: // Stubble — dots/texture around jaw
      return (
        <G opacity={0.45}>
          {[-8, -4, 0, 4, 8].map((dx) => (
            <G key={dx}>
              <Circle cx={CX + dx} cy={jawY + 4} r={1} fill={stubbleColor} />
              <Circle cx={CX + dx + 2} cy={jawY + 7} r={1} fill={stubbleColor} />
              <Circle cx={CX + dx - 2} cy={jawY + 10} r={1} fill={stubbleColor} />
            </G>
          ))}
          {[-10, -6, -2, 2, 6, 10].map((dx) => (
            <Circle key={dx} cx={CX + dx} cy={jawY} r={0.9} fill={stubbleColor} />
          ))}
        </G>
      );

    case 2: // Mustache
      return (
        <Path
          d={`M ${CX - 9} ${MOUTH_Y - 3} C ${CX - 7} ${MOUTH_Y - 7} ${CX - 2} ${MOUTH_Y - 6} ${CX} ${MOUTH_Y - 4} C ${CX + 2} ${MOUTH_Y - 6} ${CX + 7} ${MOUTH_Y - 7} ${CX + 9} ${MOUTH_Y - 3}`}
          fill={hairColor}
        />
      );

    case 3: // Goatee — mustache + chin patch
      return (
        <G>
          <Path
            d={`M ${CX - 9} ${MOUTH_Y - 3} C ${CX - 7} ${MOUTH_Y - 7} ${CX - 2} ${MOUTH_Y - 6} ${CX} ${MOUTH_Y - 4} C ${CX + 2} ${MOUTH_Y - 6} ${CX + 7} ${MOUTH_Y - 7} ${CX + 9} ${MOUTH_Y - 3}`}
            fill={hairColor}
          />
          {/* Chin patch */}
          <Ellipse cx={CX} cy={chinY + 2} rx={6} ry={5} fill={hairColor} />
          {/* Connector strip */}
          <Rect x={CX - 2} y={MOUTH_Y + 2} width={4} height={chinY - MOUTH_Y - 2} fill={hairColor} />
        </G>
      );

    case 4: // Full beard
      return (
        <Path
          d={`M ${CX - H_RX + 6} ${H_CY + 16} C ${CX - H_RX + 2} ${jawY} ${CX - 10} ${chinY + 4} ${CX} ${chinY + 6} C ${CX + 10} ${chinY + 4} ${CX + H_RX - 2} ${jawY} ${CX + H_RX - 6} ${H_CY + 16} C ${CX + H_RX - 10} ${H_CY + 8} ${CX - H_RX + 10} ${H_CY + 8} ${CX - H_RX + 6} ${H_CY + 16} Z`}
          fill={hairColor}
          opacity={0.88}
        />
      );

    default:
      return null;
  }
}

// ─── Main SVG figure ──────────────────────────────────────────────────────────

function HumanSvgAvatar({ avatar }: { avatar: Avatar }) {
  const colors = useColors();
  const isFem = avatar.gender === "feminine";
  const geo = getGeo(avatar.build, avatar.gender);
  const skin = avatar.skinTone;
  const skinDark = darken(skin, 14);
  const gear = avatar.gearColor;
  const gearDark = darken(gear, 28);
  const pant = gearDark;
  const shoe = "#1c1c1c";
  const shoeMid = "#333";

  const lSH = CX - geo.shHW;
  const rSH = CX + geo.shHW;
  const bustY = SH_Y + 20;

  const facialHair = avatar.facialHair ?? 0;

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

      {/* ── Back hair (behind everything) ─── */}
      <HairBack style={avatar.hairStyle} color={avatar.hairColor} />

      {/* ── Legs ─────────────────────────── */}
      <Path d={legPath(geo, "left")} fill={pant} />
      <Path d={legPath(geo, "right")} fill={pant} />

      {/* Knee caps */}
      <Circle cx={CX - geo.hipHW * 0.52} cy={KNEE_Y} r={geo.calfHW + 1.5} fill={darken(pant, 12)} />
      <Circle cx={CX + geo.hipHW * 0.52} cy={KNEE_Y} r={geo.calfHW + 1.5} fill={darken(pant, 12)} />

      {/* ── Shoes ────────────────────────── */}
      {(["left", "right"] as const).map((side) => {
        const s = side === "left" ? -1 : 1;
        const ax = CX + s * geo.hipHW * 0.52;
        const sw = geo.calfHW * 1.8 + 4;
        const sx = side === "left" ? ax - sw * 0.65 : ax - sw * 0.35;
        return (
          <G key={side}>
            <Rect x={sx} y={ANKLE_Y + 1} width={sw} height={FOOT_Y - ANKLE_Y + 4} rx={5} fill={shoe} />
            <Rect x={sx} y={FOOT_Y + 3} width={sw} height={3} rx={1.5} fill={shoeMid} />
          </G>
        );
      })}

      {/* ── Arms ─────────────────────────── */}
      {(["left", "right"] as const).map((side) => {
        const s = side === "left" ? -1 : 1;
        const ax = CX + s * geo.shHW;
        const aw = geo.upperArmW;
        const fw = geo.foreArmW;
        const elbY = SH_Y + 36;
        const handY = elbY + 34;
        return (
          <G key={side}>
            {/* Upper arm (jersey sleeve) */}
            <Path
              d={[
                `M ${ax + s * 2} ${SH_Y + 4}`,
                `C ${ax + s * (aw + 2)} ${SH_Y + 8} ${ax + s * (aw + 4)} ${elbY - 10} ${ax + s * aw} ${elbY}`,
                `L ${ax - s * 2} ${elbY}`,
                `C ${ax - s * 2} ${elbY - 10} ${ax - s * 2} ${SH_Y + 10} ${ax - s * 2} ${SH_Y + 4}`,
                `Z`,
              ].join(" ")}
              fill={gear}
            />
            {/* Forearm (skin) */}
            <Path
              d={[
                `M ${ax + s * (aw - 1)} ${elbY}`,
                `C ${ax + s * fw} ${elbY + 10} ${ax + s * fw} ${handY - 6} ${ax + s * (fw - 2)} ${handY}`,
                `L ${ax - s * 2} ${handY}`,
                `C ${ax - s * 3} ${handY - 6} ${ax - s * 3} ${elbY + 10} ${ax - s * 2} ${elbY}`,
                `Z`,
              ].join(" ")}
              fill={skin}
            />
            {/* Hand */}
            <Ellipse cx={ax + s * (fw * 0.5 - 1)} cy={handY + 3} rx={fw * 0.7} ry={4} fill={skin} />
          </G>
        );
      })}

      {/* ── Torso ────────────────────────── */}
      <Path d={torsoPath(geo, isFem)} fill="url(#gearGrad)" />

      {/* Jersey details */}
      <Path
        d={`M ${CX - 6} ${SH_Y} L ${CX - 5} ${HIP_Y} L ${CX + 5} ${HIP_Y} L ${CX + 6} ${SH_Y} Z`}
        fill="rgba(255,255,255,0.11)"
      />
      {/* Collar */}
      <Path
        d={`M ${CX - 12} ${SH_Y} Q ${CX} ${SH_Y + 16} ${CX + 12} ${SH_Y} L ${CX + 10} ${SH_Y - 1} Q ${CX} ${SH_Y + 13} ${CX - 10} ${SH_Y - 1} Z`}
        fill={darken(gear, 18)}
      />
      {/* Shoulder seam lines */}
      <Path d={`M ${lSH} ${SH_Y} L ${lSH + 6} ${SH_Y + 20}`} stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
      <Path d={`M ${rSH} ${SH_Y} L ${rSH - 6} ${SH_Y + 20}`} stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />

      {/* Feminine bust shading */}
      {isFem && (
        <G>
          <Path
            d={`M ${CX - 4} ${bustY} C ${CX - 14} ${bustY + 4} ${CX - 16} ${bustY + 14} ${CX - 8} ${bustY + 16} C ${CX - 2} ${bustY + 18} ${CX} ${bustY + 12} ${CX} ${bustY + 10}`}
            fill={darken(gear, 10)} opacity={0.5}
          />
          <Path
            d={`M ${CX + 4} ${bustY} C ${CX + 14} ${bustY + 4} ${CX + 16} ${bustY + 14} ${CX + 8} ${bustY + 16} C ${CX + 2} ${bustY + 18} ${CX} ${bustY + 12} ${CX} ${bustY + 10}`}
            fill={darken(gear, 10)} opacity={0.5}
          />
        </G>
      )}

      {/* ── Neck ─────────────────────────── */}
      <Path
        d={`M ${CX - NECK_HW} ${NECK_TOP + 4} L ${CX - NECK_HW - 1} ${NECK_BOT} Q ${CX} ${NECK_BOT + 3} ${CX + NECK_HW + 1} ${NECK_BOT} L ${CX + NECK_HW} ${NECK_TOP + 4} Z`}
        fill={skin}
      />

      {/* ── Head ─────────────────────────── */}
      <Ellipse cx={CX} cy={H_CY} rx={H_RX} ry={H_RY} fill="url(#skinGrad)" />
      {/* Jaw shadow */}
      <Ellipse cx={CX} cy={H_BOT - 10} rx={H_RX - 8} ry={8} fill={skinDark} opacity={0.18} />

      {/* ── Face features ─────────────────── */}
      <FaceFeatures
        skinTone={skin}
        eyeColor={avatar.eyeColor}
        hairColor={avatar.hairColor}
        isFem={isFem}
        facialHair={facialHair}
      />

      {/* ── Front hair (over head) ────────── */}
      <HairFront style={avatar.hairStyle} color={avatar.hairColor} isFem={isFem} />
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
  const glowAnim = useRef(new Animated.Value(0)).current;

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

  const translateY = bounceAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.38] });
  const glowColor = getAvatarStateColor(avatar.state, colors.orange, colors.gold);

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

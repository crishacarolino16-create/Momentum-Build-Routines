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

// ─── Body geometry ────────────────────────────────────────────────────────────

interface BodyGeo {
  shoulderHW: number; // half-width of shoulders from center
  waistHW: number;
  hipHW: number;
  thighW: number;
  calfW: number;
  armW: number;
  forearmW: number;
}

function getBodyGeo(build: string, gender: string): BodyGeo {
  const isFem = gender === "feminine";
  const base: Record<string, BodyGeo> = {
    lean: {
      shoulderHW: isFem ? 28 : 34,
      waistHW: isFem ? 18 : 20,
      hipHW: isFem ? 30 : 24,
      thighW: isFem ? 13 : 12,
      calfW: isFem ? 10 : 10,
      armW: isFem ? 9 : 10,
      forearmW: isFem ? 7 : 8,
    },
    athletic: {
      shoulderHW: isFem ? 33 : 42,
      waistHW: isFem ? 20 : 26,
      hipHW: isFem ? 36 : 30,
      thighW: isFem ? 16 : 15,
      calfW: isFem ? 12 : 12,
      armW: isFem ? 11 : 13,
      forearmW: isFem ? 9 : 10,
    },
    stocky: {
      shoulderHW: isFem ? 38 : 50,
      waistHW: isFem ? 26 : 34,
      hipHW: isFem ? 42 : 38,
      thighW: isFem ? 19 : 18,
      calfW: isFem ? 14 : 14,
      armW: isFem ? 14 : 17,
      forearmW: isFem ? 11 : 13,
    },
    broad: {
      shoulderHW: isFem ? 44 : 58,
      waistHW: isFem ? 32 : 42,
      hipHW: isFem ? 48 : 44,
      thighW: isFem ? 22 : 21,
      calfW: isFem ? 16 : 16,
      armW: isFem ? 17 : 21,
      forearmW: isFem ? 13 : 16,
    },
  };
  return base[build] ?? base.athletic;
}

// ─── SVG Avatar ───────────────────────────────────────────────────────────────

const VB_W = 200;
const VB_H = 340;
const CX = 100; // center x

// Landmark Y positions
const HEAD_CY = 38;
const HEAD_RX = 26;
const HEAD_RY = 30;
const NECK_TOP = HEAD_CY + HEAD_RY - 4;
const NECK_BOT = NECK_TOP + 18;
const SHOULDER_Y = NECK_BOT + 4;
const TORSO_MID_Y = SHOULDER_Y + 30; // waist approximately
const HIP_Y = TORSO_MID_Y + 38;
const CROTCH_Y = HIP_Y + 12;
const KNEE_Y = CROTCH_Y + 60;
const ANKLE_Y = KNEE_Y + 58;
const FOOT_Y = ANKLE_Y + 10;

interface SvgAvatarProps {
  avatar: Avatar;
  glowOpacity: Animated.AnimatedInterpolation<string | number>;
  bounceY: Animated.AnimatedInterpolation<string | number>;
}

function darken(hex: string, amount = 20): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0xff) - amount);
  const b = Math.max(0, (num & 0xff) - amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function lighten(hex: string, amount = 20): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function buildTorsoPath(geo: BodyGeo, isFem: boolean): string {
  const lShoulder = CX - geo.shoulderHW;
  const rShoulder = CX + geo.shoulderHW;
  const lWaist = CX - geo.waistHW;
  const rWaist = CX + geo.waistHW;
  const lHip = CX - geo.hipHW;
  const rHip = CX + geo.hipHW;

  if (isFem) {
    // Hourglass: wide shoulders → narrow waist → wide hips
    return [
      `M ${lShoulder} ${SHOULDER_Y}`,
      `C ${lShoulder} ${TORSO_MID_Y - 10}, ${lWaist} ${TORSO_MID_Y - 5}, ${lWaist} ${TORSO_MID_Y}`,
      `C ${lWaist} ${TORSO_MID_Y + 10}, ${lHip} ${HIP_Y - 10}, ${lHip} ${HIP_Y}`,
      `L ${rHip} ${HIP_Y}`,
      `C ${rHip} ${HIP_Y - 10}, ${rWaist} ${TORSO_MID_Y + 10}, ${rWaist} ${TORSO_MID_Y}`,
      `C ${rWaist} ${TORSO_MID_Y - 5}, ${rShoulder} ${TORSO_MID_Y - 10}, ${rShoulder} ${SHOULDER_Y}`,
      `Z`,
    ].join(" ");
  } else {
    // V-taper: wide shoulders → narrower at hips
    return [
      `M ${lShoulder} ${SHOULDER_Y}`,
      `C ${lShoulder} ${TORSO_MID_Y}, ${lWaist} ${TORSO_MID_Y}, ${lWaist} ${TORSO_MID_Y}`,
      `C ${lWaist} ${TORSO_MID_Y + 8}, ${lHip} ${HIP_Y - 5}, ${lHip} ${HIP_Y}`,
      `L ${rHip} ${HIP_Y}`,
      `C ${rHip} ${HIP_Y - 5}, ${rWaist} ${TORSO_MID_Y + 8}, ${rWaist} ${TORSO_MID_Y}`,
      `C ${rWaist} ${TORSO_MID_Y}, ${rShoulder} ${TORSO_MID_Y}, ${rShoulder} ${SHOULDER_Y}`,
      `Z`,
    ].join(" ");
  }
}

function buildArmPath(geo: BodyGeo, side: "left" | "right"): string {
  const sign = side === "left" ? -1 : 1;
  const sx = CX + sign * geo.shoulderHW; // shoulder point
  const aw = geo.armW;
  const fw = geo.forearmW;
  const elbowY = SHOULDER_Y + 38;
  const handY = elbowY + 36;

  const outerX = sx + sign * 4;
  const innerX = sx - sign * 2;

  return [
    `M ${innerX} ${SHOULDER_Y + 6}`,
    `C ${innerX - sign * 2} ${elbowY - 8}, ${outerX - sign * fw} ${elbowY - 4}, ${outerX - sign * fw} ${elbowY}`,
    `C ${outerX - sign * fw} ${elbowY + 4}, ${outerX - sign * fw * 0.8} ${handY - 4}, ${outerX - sign * fw * 0.6} ${handY}`,
    `L ${outerX + sign * fw * 0.4} ${handY}`,
    `C ${outerX + sign * fw * 0.6} ${elbowY + 4}, ${outerX + sign * aw * 0.8} ${elbowY}, ${outerX + sign * aw} ${elbowY}`,
    `C ${outerX + sign * aw} ${elbowY - 8}, ${innerX + sign * aw * 0.5} ${SHOULDER_Y + 4}, ${innerX + sign * aw * 0.5} ${SHOULDER_Y + 6}`,
    `Z`,
  ].join(" ");
}

function buildLegPath(geo: BodyGeo, side: "left" | "right"): string {
  const sign = side === "left" ? -1 : 1;
  const hipX = CX + sign * (geo.hipHW * 0.5);
  const tw = geo.thighW;
  const cw = geo.calfW;
  const lx = hipX - tw * 0.5;
  const rx = hipX + tw * 0.5;

  return [
    `M ${lx} ${CROTCH_Y}`,
    `C ${lx - 2} ${KNEE_Y - 10}, ${lx} ${KNEE_Y - 5}, ${hipX - cw * 0.6} ${KNEE_Y}`,
    `C ${hipX - cw * 0.5} ${KNEE_Y + 10}, ${hipX - cw * 0.45} ${ANKLE_Y - 5}, ${hipX - cw * 0.35} ${ANKLE_Y}`,
    `L ${hipX + cw * 0.35} ${ANKLE_Y}`,
    `C ${hipX + cw * 0.45} ${ANKLE_Y - 5}, ${hipX + cw * 0.5} ${KNEE_Y + 10}, ${hipX + cw * 0.6} ${KNEE_Y}`,
    `C ${rx} ${KNEE_Y - 5}, ${rx + 2} ${KNEE_Y - 10}, ${rx} ${CROTCH_Y}`,
    `Z`,
  ].join(" ");
}

function HairPath({
  style,
  color,
  isFem,
}: {
  style: number;
  color: string;
  isFem: boolean;
}) {
  const hair = darken(color, 0);
  const darkHair = darken(color, 25);

  switch (style) {
    case 0: // Buzz cut
      return (
        <G>
          <Path
            d={`M ${CX - HEAD_RX + 2} ${HEAD_CY} A ${HEAD_RX - 2} ${HEAD_RY} 0 0 1 ${CX + HEAD_RX - 2} ${HEAD_CY} L ${CX + HEAD_RX} ${HEAD_CY + 4} A ${HEAD_RX} ${HEAD_RY} 0 0 0 ${CX - HEAD_RX} ${HEAD_CY + 4} Z`}
            fill={hair}
          />
        </G>
      );

    case 1: // Short crop
      return (
        <G>
          <Path
            d={`M ${CX - HEAD_RX} ${HEAD_CY + 4} A ${HEAD_RX} ${HEAD_RY + 2} 0 0 1 ${CX + HEAD_RX} ${HEAD_CY + 4} L ${CX + HEAD_RX + 2} ${HEAD_CY - 2} A ${HEAD_RX + 4} ${HEAD_RY + 4} 0 0 0 ${CX - HEAD_RX - 2} ${HEAD_CY - 2} Z`}
            fill={hair}
          />
        </G>
      );

    case 2: // Medium
      return (
        <G>
          <Path
            d={`M ${CX - HEAD_RX - 3} ${HEAD_CY + 8} A ${HEAD_RX + 4} ${HEAD_RY + 6} 0 0 1 ${CX + HEAD_RX + 3} ${HEAD_CY + 8} L ${CX + HEAD_RX + 4} ${HEAD_CY - 4} C ${CX + 14} ${HEAD_CY - 32} ${CX - 14} ${HEAD_CY - 32} ${CX - HEAD_RX - 4} ${HEAD_CY - 4} Z`}
            fill={hair}
          />
          {/* Ear-level strands */}
          <Path
            d={`M ${CX - HEAD_RX - 3} ${HEAD_CY + 8} C ${CX - HEAD_RX - 8} ${NECK_TOP - 4} ${CX - HEAD_RX - 6} ${NECK_TOP + 6} ${CX - HEAD_RX - 2} ${NECK_TOP + 10}`}
            stroke={hair} strokeWidth="6" fill="none" strokeLinecap="round"
          />
          <Path
            d={`M ${CX + HEAD_RX + 3} ${HEAD_CY + 8} C ${CX + HEAD_RX + 8} ${NECK_TOP - 4} ${CX + HEAD_RX + 6} ${NECK_TOP + 6} ${CX + HEAD_RX + 2} ${NECK_TOP + 10}`}
            stroke={hair} strokeWidth="6" fill="none" strokeLinecap="round"
          />
        </G>
      );

    case 3: // Long
      return (
        <G>
          <Path
            d={`M ${CX - HEAD_RX - 3} ${HEAD_CY + 8} A ${HEAD_RX + 4} ${HEAD_RY + 6} 0 0 1 ${CX + HEAD_RX + 3} ${HEAD_CY + 8} L ${CX + HEAD_RX + 5} ${HEAD_CY - 4} C ${CX + 16} ${HEAD_CY - 34} ${CX - 16} ${HEAD_CY - 34} ${CX - HEAD_RX - 5} ${HEAD_CY - 4} Z`}
            fill={hair}
          />
          {/* Long strands on sides */}
          <Path
            d={`M ${CX - HEAD_RX - 3} ${HEAD_CY + 6} C ${CX - HEAD_RX - 12} ${SHOULDER_Y} ${CX - HEAD_RX - 8} ${SHOULDER_Y + 20} ${CX - HEAD_RX - 4} ${SHOULDER_Y + 40}`}
            stroke={hair} strokeWidth="10" fill="none" strokeLinecap="round"
          />
          <Path
            d={`M ${CX + HEAD_RX + 3} ${HEAD_CY + 6} C ${CX + HEAD_RX + 12} ${SHOULDER_Y} ${CX + HEAD_RX + 8} ${SHOULDER_Y + 20} ${CX + HEAD_RX + 4} ${SHOULDER_Y + 40}`}
            stroke={hair} strokeWidth="10" fill="none" strokeLinecap="round"
          />
          {/* Center back panel */}
          <Path
            d={`M ${CX - 10} ${NECK_TOP} C ${CX - 14} ${SHOULDER_Y + 10} ${CX - 12} ${SHOULDER_Y + 30} ${CX - 8} ${SHOULDER_Y + 48} L ${CX + 8} ${SHOULDER_Y + 48} C ${CX + 12} ${SHOULDER_Y + 30} ${CX + 14} ${SHOULDER_Y + 10} ${CX + 10} ${NECK_TOP} Z`}
            fill={darkHair}
          />
        </G>
      );

    case 4: // Curly / Afro
      return (
        <G>
          <Circle cx={CX} cy={HEAD_CY - 20} r={HEAD_RX + 8} fill={hair} />
          <Circle cx={CX - HEAD_RX + 4} cy={HEAD_CY - 6} r={HEAD_RX - 2} fill={hair} />
          <Circle cx={CX + HEAD_RX - 4} cy={HEAD_CY - 6} r={HEAD_RX - 2} fill={hair} />
          <Circle cx={CX - 4} cy={HEAD_CY - 26} r={HEAD_RX - 4} fill={darkHair} />
          <Circle cx={CX + 10} cy={HEAD_CY - 18} r={HEAD_RX - 8} fill={lighten(hair, 10)} />
        </G>
      );

    case 5: // Braids / Locs
      return (
        <G>
          <Path
            d={`M ${CX - HEAD_RX - 3} ${HEAD_CY + 8} A ${HEAD_RX + 4} ${HEAD_RY + 6} 0 0 1 ${CX + HEAD_RX + 3} ${HEAD_CY + 8} L ${CX + HEAD_RX + 5} ${HEAD_CY - 4} C ${CX + 16} ${HEAD_CY - 34} ${CX - 16} ${HEAD_CY - 34} ${CX - HEAD_RX - 5} ${HEAD_CY - 4} Z`}
            fill={hair}
          />
          {/* Braid strands */}
          {[-14, -6, 2, 10, 18].map((offset, i) => (
            <Path
              key={i}
              d={`M ${CX + offset} ${NECK_TOP - 2} C ${CX + offset - 2} ${SHOULDER_Y} ${CX + offset + 2} ${SHOULDER_Y + 20} ${CX + offset} ${SHOULDER_Y + 50}`}
              stroke={i % 2 === 0 ? hair : darkHair}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </G>
      );

    case 6: // Mohawk
      return (
        <G>
          <Path
            d={`M ${CX - 8} ${HEAD_CY + 6} L ${CX - 12} ${HEAD_CY - 20} C ${CX - 8} ${HEAD_CY - 38} ${CX + 8} ${HEAD_CY - 38} ${CX + 12} ${HEAD_CY - 20} L ${CX + 8} ${HEAD_CY + 6} Z`}
            fill={hair}
          />
          {/* Shaved sides (dark stubble) */}
          <Path
            d={`M ${CX - HEAD_RX} ${HEAD_CY + 4} A ${HEAD_RX} ${HEAD_RY} 0 0 1 ${CX - 8} ${HEAD_CY + 6} L ${CX - 8} ${HEAD_CY - 10} A ${HEAD_RX - 4} ${HEAD_RY - 4} 0 0 0 ${CX - HEAD_RX + 2} ${HEAD_CY} Z`}
            fill={darken(color, 60)}
            opacity={0.3}
          />
          <Path
            d={`M ${CX + HEAD_RX} ${HEAD_CY + 4} A ${HEAD_RX} ${HEAD_RY} 0 0 0 ${CX + 8} ${HEAD_CY + 6} L ${CX + 8} ${HEAD_CY - 10} A ${HEAD_RX - 4} ${HEAD_RY - 4} 0 0 1 ${CX + HEAD_RX - 2} ${HEAD_CY} Z`}
            fill={darken(color, 60)}
            opacity={0.3}
          />
        </G>
      );

    case 7: // Shaved / Bald
    default:
      return (
        <G>
          <Path
            d={`M ${CX - HEAD_RX + 4} ${HEAD_CY + 2} A ${HEAD_RX - 4} ${HEAD_RY - 2} 0 0 1 ${CX + HEAD_RX - 4} ${HEAD_CY + 2} L ${CX + HEAD_RX - 2} ${HEAD_CY - 2} A ${HEAD_RX} ${HEAD_RY} 0 0 0 ${CX - HEAD_RX + 2} ${HEAD_CY - 2} Z`}
            fill={darken(color, 20)}
            opacity={0.25}
          />
        </G>
      );
  }
}

function FaceFeatures({
  skinTone,
  eyeColor,
  hairColor,
  isFem,
}: {
  skinTone: string;
  eyeColor: string;
  hairColor: string;
  isFem: boolean;
}) {
  const eyeY = HEAD_CY + 6;
  const eyeSpacing = 9;
  const eyeRX = isFem ? 8 : 7;
  const eyeRY = isFem ? 5.5 : 4.5;
  const shadowColor = darken(skinTone, 18);
  const browPeak = eyeY - eyeRY - (isFem ? 8 : 7);
  const browBase = eyeY - eyeRY - 5;

  return (
    <G>
      {/* Eyebrows */}
      <Path
        d={`M ${CX - eyeSpacing - eyeRX + 1} ${browBase} Q ${CX - eyeSpacing} ${browPeak} ${CX - eyeSpacing + eyeRX - 1} ${browBase}`}
        stroke={hairColor}
        strokeWidth={isFem ? 1.8 : 2.2}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d={`M ${CX + eyeSpacing - eyeRX + 1} ${browBase} Q ${CX + eyeSpacing} ${browPeak} ${CX + eyeSpacing + eyeRX - 1} ${browBase}`}
        stroke={hairColor}
        strokeWidth={isFem ? 1.8 : 2.2}
        fill="none"
        strokeLinecap="round"
      />

      {/* Eye whites */}
      <Ellipse cx={CX - eyeSpacing} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="white" />
      <Ellipse cx={CX + eyeSpacing} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="white" />

      {/* Iris */}
      <Circle cx={CX - eyeSpacing} cy={eyeY} r={eyeRY * 0.72} fill={eyeColor} />
      <Circle cx={CX + eyeSpacing} cy={eyeY} r={eyeRY * 0.72} fill={eyeColor} />

      {/* Pupil */}
      <Circle cx={CX - eyeSpacing} cy={eyeY} r={eyeRY * 0.38} fill="#0a0a0a" />
      <Circle cx={CX + eyeSpacing} cy={eyeY} r={eyeRY * 0.38} fill="#0a0a0a" />

      {/* Eye highlight */}
      <Circle cx={CX - eyeSpacing + 2} cy={eyeY - 1.5} r={1.4} fill="rgba(255,255,255,0.85)" />
      <Circle cx={CX + eyeSpacing + 2} cy={eyeY - 1.5} r={1.4} fill="rgba(255,255,255,0.85)" />

      {/* Eyelashes — feminine only */}
      {isFem && (
        <G>
          {/* Upper lashes left */}
          {[-6, -4, -2, 0, 2, 4, 6].map((dx, i) => (
            <Path
              key={`ll${i}`}
              d={`M ${CX - eyeSpacing + dx} ${eyeY - eyeRY} L ${CX - eyeSpacing + dx - 0.5 * Math.sign(dx - 0.5)} ${eyeY - eyeRY - 2.5}`}
              stroke={hairColor}
              strokeWidth="1"
              strokeLinecap="round"
            />
          ))}
          {/* Upper lashes right */}
          {[-6, -4, -2, 0, 2, 4, 6].map((dx, i) => (
            <Path
              key={`rl${i}`}
              d={`M ${CX + eyeSpacing + dx} ${eyeY - eyeRY} L ${CX + eyeSpacing + dx - 0.5 * Math.sign(dx - 0.5)} ${eyeY - eyeRY - 2.5}`}
              stroke={hairColor}
              strokeWidth="1"
              strokeLinecap="round"
            />
          ))}
        </G>
      )}

      {/* Eye outline / lid */}
      <Ellipse cx={CX - eyeSpacing} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="none" stroke={shadowColor} strokeWidth="0.8" />
      <Ellipse cx={CX + eyeSpacing} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="none" stroke={shadowColor} strokeWidth="0.8" />

      {/* Nose */}
      <Path
        d={`M ${CX - 3} ${eyeY + 8} C ${CX - 5} ${eyeY + 13} ${CX - 4} ${eyeY + 15} ${CX} ${eyeY + 15} C ${CX + 4} ${eyeY + 15} ${CX + 5} ${eyeY + 13} ${CX + 3} ${eyeY + 8}`}
        stroke={shadowColor}
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Mouth */}
      <Path
        d={isFem
          ? `M ${CX - 6} ${eyeY + 21} Q ${CX - 2} ${eyeY + 24} ${CX} ${eyeY + 23} Q ${CX + 2} ${eyeY + 24} ${CX + 6} ${eyeY + 21}`
          : `M ${CX - 6} ${eyeY + 21} Q ${CX} ${eyeY + 24} ${CX + 6} ${eyeY + 21}`
        }
        stroke={shadowColor}
        strokeWidth={isFem ? 1.4 : 1.6}
        fill="none"
        strokeLinecap="round"
      />

      {/* Cheeks (feminine) */}
      {isFem && (
        <G>
          <Ellipse cx={CX - eyeSpacing - 4} cy={eyeY + 12} rx={6} ry={4} fill="rgba(255,100,100,0.15)" />
          <Ellipse cx={CX + eyeSpacing + 4} cy={eyeY + 12} rx={6} ry={4} fill="rgba(255,100,100,0.15)" />
        </G>
      )}

      {/* Ear left */}
      <Ellipse cx={CX - HEAD_RX - 2} cy={HEAD_CY + 8} rx={4} ry={5.5} fill={skinTone} stroke={shadowColor} strokeWidth="0.5" />
      {/* Ear right */}
      <Ellipse cx={CX + HEAD_RX + 2} cy={HEAD_CY + 8} rx={4} ry={5.5} fill={skinTone} stroke={shadowColor} strokeWidth="0.5" />
    </G>
  );
}

function HumanSvgAvatar({ avatar }: { avatar: Avatar }) {
  const colors = useColors();
  const isFem = avatar.gender === "feminine";
  const geo = getBodyGeo(avatar.build, avatar.gender);
  const skin = avatar.skinTone;
  const skinDark = darken(skin, 15);
  const gear = avatar.gearColor;
  const gearDark = darken(gear, 25);
  const pantColor = gearDark;
  const shoeColor = "#1a1a1a";

  const lShoulder = CX - geo.shoulderHW;
  const rShoulder = CX + geo.shoulderHW;
  const neckW = 10;

  // Feminine bust indication
  const bustY = SHOULDER_Y + 22;

  return (
    <Svg width={VB_W} height={VB_H} viewBox={`0 0 ${VB_W} ${VB_H}`}>
      <Defs>
        <RadialGradient id="headGrad" cx="45%" cy="35%" r="55%">
          <Stop offset="0%" stopColor={lighten(skin, 15)} />
          <Stop offset="100%" stopColor={skin} />
        </RadialGradient>
        <RadialGradient id="bodyGrad" cx="50%" cy="30%" r="70%">
          <Stop offset="0%" stopColor={lighten(gear, 10)} />
          <Stop offset="100%" stopColor={gear} />
        </RadialGradient>
      </Defs>

      {/* ── Legs (behind torso) ─────────────── */}
      <Path d={buildLegPath(geo, "left")} fill={pantColor} />
      <Path d={buildLegPath(geo, "right")} fill={pantColor} />

      {/* Knee highlights */}
      <Circle cx={CX - geo.hipHW * 0.5} cy={KNEE_Y} r={geo.calfW * 0.5 + 1} fill={darken(pantColor, 10)} />
      <Circle cx={CX + geo.hipHW * 0.5} cy={KNEE_Y} r={geo.calfW * 0.5 + 1} fill={darken(pantColor, 10)} />

      {/* Shoes */}
      {/* Left shoe — rounded rectangle pointing left */}
      <Rect
        x={CX - geo.hipHW * 0.5 - geo.calfW * 1.3}
        y={ANKLE_Y + 2}
        width={geo.calfW * 2.1}
        height={FOOT_Y - ANKLE_Y + 4}
        rx={4}
        ry={4}
        fill={shoeColor}
      />
      {/* Right shoe — rounded rectangle pointing right */}
      <Rect
        x={CX + geo.hipHW * 0.5 - geo.calfW * 0.8}
        y={ANKLE_Y + 2}
        width={geo.calfW * 2.1}
        height={FOOT_Y - ANKLE_Y + 4}
        rx={4}
        ry={4}
        fill={shoeColor}
      />
      {/* Shoe soles */}
      <Rect x={CX - geo.hipHW * 0.5 - geo.calfW * 1.3} y={FOOT_Y + 4} width={geo.calfW * 2.1} height={3} rx={1} fill="#444" />
      <Rect x={CX + geo.hipHW * 0.5 - geo.calfW * 0.8} y={FOOT_Y + 4} width={geo.calfW * 2.1} height={3} rx={1} fill="#444" />

      {/* ── Arms (behind torso) ─────────────── */}
      {/* Left arm skin (forearm) */}
      <Path d={buildArmPath(geo, "left")} fill={skin} />
      {/* Right arm skin (forearm) */}
      <Path d={buildArmPath(geo, "right")} fill={skin} />
      {/* Left sleeve */}
      <Path
        d={[
          `M ${lShoulder} ${SHOULDER_Y + 6}`,
          `C ${lShoulder - 4} ${SHOULDER_Y + 20} ${lShoulder - geo.armW - 2} ${SHOULDER_Y + 22} ${lShoulder - geo.armW} ${SHOULDER_Y + 26}`,
          `L ${lShoulder + 2} ${SHOULDER_Y + 26}`,
          `C ${lShoulder + 2} ${SHOULDER_Y + 16} ${lShoulder - 2} ${SHOULDER_Y + 10} ${lShoulder} ${SHOULDER_Y + 6}`,
          `Z`,
        ].join(" ")}
        fill={gear}
      />
      {/* Right sleeve */}
      <Path
        d={[
          `M ${rShoulder} ${SHOULDER_Y + 6}`,
          `C ${rShoulder + 4} ${SHOULDER_Y + 20} ${rShoulder + geo.armW + 2} ${SHOULDER_Y + 22} ${rShoulder + geo.armW} ${SHOULDER_Y + 26}`,
          `L ${rShoulder - 2} ${SHOULDER_Y + 26}`,
          `C ${rShoulder - 2} ${SHOULDER_Y + 16} ${rShoulder + 2} ${SHOULDER_Y + 10} ${rShoulder} ${SHOULDER_Y + 6}`,
          `Z`,
        ].join(" ")}
        fill={gear}
      />

      {/* ── Torso ──────────────────────────── */}
      <Path d={buildTorsoPath(geo, isFem)} fill="url(#bodyGrad)" />

      {/* Jersey details */}
      {/* Center stripe */}
      <Path
        d={`M ${CX - 5} ${SHOULDER_Y} L ${CX - 4} ${HIP_Y} L ${CX + 4} ${HIP_Y} L ${CX + 5} ${SHOULDER_Y} Z`}
        fill="rgba(255,255,255,0.12)"
      />
      {/* Collar */}
      <Path
        d={`M ${CX - 10} ${SHOULDER_Y} Q ${CX} ${SHOULDER_Y + 14} ${CX + 10} ${SHOULDER_Y} L ${CX + 8} ${SHOULDER_Y - 2} Q ${CX} ${SHOULDER_Y + 10} ${CX - 8} ${SHOULDER_Y - 2} Z`}
        fill={darken(gear, 15)}
      />

      {/* Feminine bust shape */}
      {isFem && (
        <G>
          <Path
            d={`M ${CX - 6} ${bustY} C ${CX - 14} ${bustY + 2} ${CX - 16} ${bustY + 10} ${CX - 10} ${bustY + 12} C ${CX - 4} ${bustY + 14} ${CX - 2} ${bustY + 10} ${CX} ${bustY + 9}`}
            fill={darken(gear, 8)}
            opacity={0.6}
          />
          <Path
            d={`M ${CX + 6} ${bustY} C ${CX + 14} ${bustY + 2} ${CX + 16} ${bustY + 10} ${CX + 10} ${bustY + 12} C ${CX + 4} ${bustY + 14} ${CX + 2} ${bustY + 10} ${CX} ${bustY + 9}`}
            fill={darken(gear, 8)}
            opacity={0.6}
          />
        </G>
      )}

      {/* ── Neck ───────────────────────────── */}
      <Path
        d={`M ${CX - neckW} ${NECK_TOP} C ${CX - neckW} ${NECK_BOT - 4} ${CX - neckW + 2} ${NECK_BOT} ${CX - neckW + 3} ${NECK_BOT} L ${CX + neckW - 3} ${NECK_BOT} C ${CX + neckW - 2} ${NECK_BOT} ${CX + neckW} ${NECK_BOT - 4} ${CX + neckW} ${NECK_TOP} Z`}
        fill={skin}
      />

      {/* ── Head ───────────────────────────── */}
      {/* Head shape */}
      <Ellipse
        cx={CX}
        cy={HEAD_CY}
        rx={HEAD_RX}
        ry={HEAD_RY}
        fill="url(#headGrad)"
      />

      {/* Face features */}
      <FaceFeatures
        skinTone={skin}
        eyeColor={avatar.eyeColor}
        hairColor={avatar.hairColor}
        isFem={isFem}
      />

      {/* ── Hair (on top of head) ────────────── */}
      <HairPath style={avatar.hairStyle} color={avatar.hairColor} isFem={isFem} />
    </Svg>
  );
}

// ─── Animated wrapper ─────────────────────────────────────────────────────────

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

  const sizeMap = { small: 70, medium: 160, large: 240 };
  const px = sizeMap[size];
  const aspectH = (px * VB_H) / VB_W;

  useEffect(() => {
    if (!doAnimate) return;
    const duration = avatar.state === "peak" ? 500 : avatar.state === "training" ? 700 : 1100;
    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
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
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.0, 0.35] });
  const glowColor = getAvatarStateColor(avatar.state, colors.orange, colors.gold);

  return (
    <View style={[{ width: px, height: aspectH, alignItems: "center", overflow: "visible" }, style]}>
      {/* Glow ring for peak state */}
      {avatar.state === "peak" && (
        <Animated.View
          style={{
            position: "absolute",
            top: "15%",
            width: px * 0.8,
            height: px * 0.8,
            borderRadius: px * 0.4,
            backgroundColor: glowColor,
            opacity: glowOpacity,
            alignSelf: "center",
          }}
        />
      )}
      <Animated.View style={{ transform: [{ translateY }], width: px, height: aspectH }}>
        <HumanSvgAvatar avatar={avatar} />
      </Animated.View>
    </View>
  );
}

/**
 * AvatarDisplay — preset-driven SVG avatar.
 * All geometry resolved from data/avatarConfig.ts preset lookups.
 * Features: stage backgrounds, sport equipment, visually distinct outfits,
 * and dramatically different body types (Lean / Athletic V-taper / Stocky).
 */
import React, { useEffect, useRef } from "react";
import { Animated, Easing, View, ViewStyle } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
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

// ─── Re-exports for builder ───────────────────────────────────────────────────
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

// ─── Fixed skeleton rig constants ─────────────────────────────────────────────
// Every mesh is anchored to these coordinates. Changing body type swaps the
// BodyGeo widths; the Y-positions below NEVER change (consistent rig).

const VB_W = 200;
const VB_H = 340;
const CX   = 100;

// Head anchor
const H_CY = 52;
// Neck
const NECK_HW  = 11;
// Body skeleton (Y-positions — fixed for all body types)
const SH_Y     = 118;
const WAIST_Y  = SH_Y + 44;
const HIP_Y    = WAIST_Y + 18;
const CROTCH_Y = HIP_Y + 10;
const KNEE_Y   = CROTCH_Y + 52;
const ANKLE_Y  = KNEE_Y + 48;
const FOOT_Y   = ANKLE_Y + 10;
// Arms
const ELB_Y    = SH_Y + 36;
const HAND_Y   = ELB_Y + 34;
// Face
const EYE_SEP  = 11;
const BROW_GAP = 12;

// ─── Stage background ─────────────────────────────────────────────────────────

function StageBackground({ preset }: { preset: number }) {
  switch (preset) {
    case 1: // Gym — dark with rack silhouette
      return (
        <G>
          <Rect x={0} y={0} width={VB_W} height={VB_H} fill="#1A1A1A" />
          {/* floor */}
          <Rect x={0} y={VB_H - 50} width={VB_W} height={50} fill="#222" />
          {/* rubber mat lines */}
          {[0, 20, 40, 60, 80, 100].map((ox) => (
            <Line key={ox} x1={ox} y1={VB_H - 50} x2={ox} y2={VB_H} stroke="#2A2A2A" strokeWidth={1} />
          ))}
          {/* weight rack silhouette (left) */}
          <Rect x={2}  y={VB_H - 140} width={6}  height={90} fill="#2E2E2E" rx={2} />
          <Rect x={2}  y={VB_H - 160} width={20} height={6}  fill="#2E2E2E" rx={2} />
          <Rect x={8}  y={VB_H - 154} width={4}  height={50} fill="#2E2E2E" rx={2} />
          {/* weight rack silhouette (right) */}
          <Rect x={VB_W - 8}  y={VB_H - 140} width={6}  height={90} fill="#2E2E2E" rx={2} />
          <Rect x={VB_W - 22} y={VB_H - 160} width={20} height={6}  fill="#2E2E2E" rx={2} />
          <Rect x={VB_W - 12} y={VB_H - 154} width={4}  height={50} fill="#2E2E2E" rx={2} />
        </G>
      );

    case 2: // Running Track — red oval on dark
      return (
        <G>
          <Rect x={0} y={0} width={VB_W} height={VB_H} fill="#1A1008" />
          {/* outer track oval */}
          <Ellipse cx={CX} cy={VB_H - 30} rx={90} ry={54} fill="#B03A2E" />
          <Ellipse cx={CX} cy={VB_H - 30} rx={70} ry={40} fill="#1A1008" />
          {/* inner grass */}
          <Ellipse cx={CX} cy={VB_H - 30} rx={65} ry={36} fill="#1A2E0A" />
          {/* lane lines */}
          {[82, 74, 66].map((r) => (
            <Ellipse key={r} cx={CX} cy={VB_H - 30} rx={r} ry={r * 0.6} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={0.8} />
          ))}
          {/* starting line */}
          <Line x1={CX} y1={VB_H - 82} x2={CX} y2={VB_H - 84} stroke="white" strokeWidth={12} opacity={0.5} />
        </G>
      );

    case 3: // Basketball Court — hardwood floor + court lines
      return (
        <G>
          {/* hardwood floor */}
          <Rect x={0} y={0} width={VB_W} height={VB_H} fill="#C8963A" />
          {/* wood grain lines */}
          {Array.from({ length: 22 }, (_, i) => (
            <Line key={i} x1={0} y1={i * 16} x2={VB_W} y2={i * 16} stroke="#B8862E" strokeWidth={0.8} />
          ))}
          {/* court lines */}
          <Rect x={12} y={12} width={VB_W - 24} height={VB_H - 24} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} />
          {/* center circle */}
          <Circle cx={CX} cy={VB_H / 2} r={32} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2} />
          <Line x1={CX} y1={12} x2={CX} y2={VB_H - 12} stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} />
          {/* three-point arc (bottom) */}
          <Path d={`M 22 ${VB_H - 14} A 60 60 0 0 1 ${VB_W - 22} ${VB_H - 14}`} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2} />
        </G>
      );

    case 4: // Ice Rink — white ice + blue lines
      return (
        <G>
          <Rect x={0} y={0} width={VB_W} height={VB_H} fill="#D6EEF8" />
          {/* ice texture lines */}
          {Array.from({ length: 12 }, (_, i) => (
            <Line key={i} x1={0} y1={i * 28} x2={VB_W} y2={i * 28} stroke="rgba(180,210,230,0.5)" strokeWidth={0.7} />
          ))}
          {/* red centre line */}
          <Line x1={CX} y1={0} x2={CX} y2={VB_H} stroke="#CC2222" strokeWidth={3} opacity={0.7} />
          {/* blue lines */}
          <Line x1={60} y1={0} x2={60} y2={VB_H} stroke="#1A44CC" strokeWidth={2} opacity={0.6} />
          <Line x1={140} y1={0} x2={140} y2={VB_H} stroke="#1A44CC" strokeWidth={2} opacity={0.6} />
          {/* face-off circles */}
          <Circle cx={CX} cy={VB_H / 2} r={28} fill="none" stroke="#CC2222" strokeWidth={1.5} opacity={0.5} />
          <Circle cx={40}  cy={80}        r={16} fill="none" stroke="#CC2222" strokeWidth={1} opacity={0.4} />
          <Circle cx={160} cy={80}        r={16} fill="none" stroke="#CC2222" strokeWidth={1} opacity={0.4} />
          <Circle cx={40}  cy={260}       r={16} fill="none" stroke="#CC2222" strokeWidth={1} opacity={0.4} />
          <Circle cx={160} cy={260}       r={16} fill="none" stroke="#CC2222" strokeWidth={1} opacity={0.4} />
        </G>
      );

    default: // None
      return null;
  }
}

// ─── Sport equipment ──────────────────────────────────────────────────────────

function Equipment({ type, geo, skin }: { type: string; geo: BodyGeo; skin: string }) {
  // Right-hand anchor
  const ax   = CX + geo.shHW;
  const fw   = geo.foreArmW;
  const hx   = ax + fw * 0.6 + 2;  // hand center X (right side)
  const hy   = HAND_Y + 3;          // hand center Y

  switch (type) {
    case "bottle": {
      // Slim water bottle: below/right of right hand
      const bx = hx + 4;
      const by = hy - 2;
      return (
        <G>
          <Rect x={bx - 5} y={by} width={10} height={22} rx={4} fill="#E8F4FE" stroke="rgba(0,0,0,0.15)" strokeWidth={0.8} />
          <Rect x={bx - 3} y={by - 3} width={6} height={5} rx={2} fill="#A8D4F0" />
          {/* label stripe */}
          <Rect x={bx - 5} y={by + 7} width={10} height={5} rx={0} fill="#3B9EE0" opacity={0.6} />
        </G>
      );
    }

    case "dumbbell": {
      // Dumbbell across right hand area
      const dx = hx + 2;
      const dy = hy;
      return (
        <G>
          {/* bar */}
          <Rect x={dx - 2} y={dy - 8} width={4} height={16} rx={2} fill="#888" />
          {/* weights */}
          <Ellipse cx={dx} cy={dy - 8}  rx={8} ry={4} fill="#555" />
          <Ellipse cx={dx} cy={dy + 8}  rx={8} ry={4} fill="#555" />
          <Ellipse cx={dx} cy={dy - 9}  rx={6} ry={3} fill="#666" />
          <Ellipse cx={dx} cy={dy + 9}  rx={6} ry={3} fill="#666" />
        </G>
      );
    }

    case "basketball": {
      // Basketball sphere next to right hand
      const bx = hx + 10;
      const by = hy - 2;
      const r  = 12;
      return (
        <G>
          <Circle cx={bx} cy={by} r={r} fill="#E8651A" />
          {/* seam lines */}
          <Path d={`M ${bx - r} ${by} A ${r} ${r} 0 0 1 ${bx + r} ${by}`} fill="none" stroke="#3A1A00" strokeWidth={0.9} opacity={0.7} />
          <Path d={`M ${bx} ${by - r} A ${r} ${r} 0 0 1 ${bx} ${by + r}`} fill="none" stroke="#3A1A00" strokeWidth={0.9} opacity={0.7} />
          <Path d={`M ${bx - r + 3} ${by - 8} Q ${bx - 4} ${by} ${bx - r + 3} ${by + 8}`} fill="none" stroke="#3A1A00" strokeWidth={0.9} opacity={0.6} />
          <Path d={`M ${bx + r - 3} ${by - 8} Q ${bx + 4} ${by} ${bx + r - 3} ${by + 8}`} fill="none" stroke="#3A1A00" strokeWidth={0.9} opacity={0.6} />
        </G>
      );
    }

    case "goggles": {
      // Swim goggles strapped to forehead — rendered at head level (no arm pos needed)
      const gx = CX;
      const gy = H_CY - 30;
      return (
        <G>
          {/* strap */}
          <Path d={`M ${gx - 22} ${gy + 2} Q ${gx} ${gy - 6} ${gx + 22} ${gy + 2}`} stroke="#1A1A6E" strokeWidth={3} fill="none" />
          {/* left lens */}
          <Ellipse cx={gx - 9} cy={gy + 3} rx={8} ry={5} fill="#3A88C8" opacity={0.7} stroke="#1A1A6E" strokeWidth={1.2} />
          {/* right lens */}
          <Ellipse cx={gx + 9} cy={gy + 3} rx={8} ry={5} fill="#3A88C8" opacity={0.7} stroke="#1A1A6E" strokeWidth={1.2} />
          {/* bridge */}
          <Line x1={gx - 1} y1={gy + 3} x2={gx + 1} y2={gy + 3} stroke="#1A1A6E" strokeWidth={2} />
          {/* lens shine */}
          <Ellipse cx={gx - 11} cy={gy + 1} rx={2.5} ry={1.5} fill="white" opacity={0.45} />
          <Ellipse cx={gx + 7}  cy={gy + 1} rx={2.5} ry={1.5} fill="white" opacity={0.45} />
        </G>
      );
    }

    default:
      return null;
  }
}

// ─── Hair: back layer ─────────────────────────────────────────────────────────

function HairBack({ preset, color, headRX, headRY, headTop, headBot }: {
  preset: number; color: string;
  headRX: number; headRY: number; headTop: number; headBot: number;
}) {
  const dark = darken(color, 22);
  switch (preset) {
    case 3: return (
      <G>
        <Path d={`M ${CX - headRX - 4} ${H_CY + 4} C ${CX - headRX - 14} ${SH_Y + 10} ${CX - headRX - 10} ${SH_Y + 38} ${CX - headRX} ${SH_Y + 68} L ${CX + headRX} ${SH_Y + 68} C ${CX + headRX + 10} ${SH_Y + 38} ${CX + headRX + 14} ${SH_Y + 10} ${CX + headRX + 4} ${H_CY + 4} A ${headRX + 6} ${headRY + 6} 0 0 0 ${CX - headRX - 4} ${H_CY + 4} Z`} fill={color} />
        <Path d={`M ${CX - 10} ${headBot - 4} C ${CX - 12} ${SH_Y + 18} ${CX - 10} ${SH_Y + 48} ${CX - 8} ${SH_Y + 70} L ${CX + 8} ${SH_Y + 70} C ${CX + 10} ${SH_Y + 48} ${CX + 12} ${SH_Y + 18} ${CX + 10} ${headBot - 4} Z`} fill={dark} />
      </G>
    );
    case 4: {
      // Curly back: afro-style rounded mass behind the head
      const topY = headTop - 20;
      const midY = (topY + H_CY) / 2;
      const puffH = (H_CY - topY) * 0.56 + 8;
      return (
        <G>
          {/* Wide base covering back of head */}
          <Ellipse cx={CX} cy={midY + 4} rx={headRX + 18} ry={puffH} fill={color} />
          {/* Bumpy puffs along the outer edge */}
          {([-36, -22, -8, 8, 22, 36] as number[]).map((dx) => (
            <Circle key={dx} cx={CX + dx} cy={topY + 8} r={9} fill={color} />
          ))}
          {([-28, -14, 0, 14, 28] as number[]).map((dx) => (
            <Circle key={dx} cx={CX + dx} cy={topY + 2} r={7} fill={color} />
          ))}
          {/* Side puffs */}
          <Circle cx={CX - headRX - 14} cy={H_CY - 4} r={10} fill={color} />
          <Circle cx={CX + headRX + 14} cy={H_CY - 4} r={10} fill={color} />
        </G>
      );
    }
    case 5: return (
      <G>
        <Path d={`M ${CX - headRX} ${H_CY} A ${headRX + 4} ${headRY + 4} 0 0 1 ${CX + headRX} ${H_CY} L ${CX + headRX + 6} ${headTop + 4} A ${headRX + 8} ${headRY + 8} 0 0 0 ${CX - headRX - 6} ${headTop + 4} Z`} fill={color} />
        {[-18, -6, 6, 18].map((ox, i) => (
          <Path key={i} d={`M ${CX + ox} ${headBot - 4} C ${CX + ox - 3} ${SH_Y + 18} ${CX + ox + 3} ${SH_Y + 48} ${CX + ox} ${SH_Y + 62}`} stroke={i % 2 === 0 ? color : dark} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </G>
    );
    case 8: return (
      <G>
        <Circle cx={CX} cy={headTop + 2} r={14} fill={color} />
        <Circle cx={CX} cy={headTop + 2} r={10} fill={dark} opacity={0.4} />
        <Path d={`M ${CX - 8} ${headTop + 4} A 8 8 0 0 1 ${CX + 8} ${headTop + 4}`} stroke={dark} strokeWidth={1.5} fill="none" />
      </G>
    );
    case 9: {
      // Ponytail back: smooth cap + elastic band + flowing tail
      const topY = headTop - 9;
      const sideHX9 = headRX * 0.84;
      const hairlineY9 = headTop + (H_CY - headTop) * 0.38;
      return (
        <G>
          {/* Smooth back cap (same bezier approach as HairFront.cap) */}
          <Path
            d={
              `M ${CX - sideHX9} ${hairlineY9} ` +
              `C ${CX - headRX * 0.92} ${H_CY - headRY * 0.84} ${CX - headRX * 0.26} ${topY + 3} ${CX} ${topY} ` +
              `C ${CX + headRX * 0.26} ${topY + 3} ${CX + headRX * 0.92} ${H_CY - headRY * 0.84} ${CX + sideHX9} ${hairlineY9} ` +
              `A ${sideHX9} ${(hairlineY9 - headTop) * 0.68} 0 0 0 ${CX - sideHX9} ${hairlineY9} Z`
            }
            fill={color}
          />
          {/* Elastic band / hair tie */}
          <Rect x={CX - 5} y={topY + 14} width={10} height={6} rx={3} fill={dark} />
          {/* Flowing tail curving to the right */}
          <Path
            d={`M ${CX} ${topY + 20} C ${CX + 8} ${SH_Y - 4} ${CX + 14} ${SH_Y + 16} ${CX + 6} ${SH_Y + 38}`}
            stroke={color} strokeWidth={10} fill="none" strokeLinecap="round"
          />
        </G>
      );
    }
    default: return null;
  }
}

// ─── Hair: front layer ────────────────────────────────────────────────────────
// All styles use smooth cubic-bezier curves so tops are rounded, never squared.
// hairlineY = natural hairline position (~30% down from headTop toward H_CY).
// cap(vol) builds a smooth dome that rises `vol` units above headTop.

function HairFront({ preset, color, headRX, headRY, headTop, headBot }: {
  preset: number; color: string;
  headRX: number; headRY: number; headTop: number; headBot: number;
}) {
  const dark  = darken(color, 22);
  const light = lighten(color, 14);

  // Hairline sits ~38% of the way down from head-top to head-centre
  const hairlineY = headTop + (H_CY - headTop) * 0.38;
  // Hair lateral half-width at hairline height (slightly inside head edge)
  const sideHX = headRX * 0.84;

  // Smooth rounded dome: rises `vol` px above headTop, fills down to hairlineY.
  // Uses two mirrored cubic bezier segments over the crown.
  function cap(vol: number): string {
    const topY  = headTop - vol;
    const lx    = CX - sideHX;
    const rx    = CX + sideHX;
    // control points curve strongly over the skull
    const lc1x  = CX - headRX * 0.92, lc1y = H_CY - headRY * 0.84;
    const lc2x  = CX - headRX * 0.26, lc2y = topY + vol * 0.28;
    const rc1x  = CX + headRX * 0.26, rc1y = topY + vol * 0.28;
    const rc2x  = CX + headRX * 0.92, rc2y = H_CY - headRY * 0.84;
    return (
      `M ${lx} ${hairlineY} ` +
      `C ${lc1x} ${lc1y} ${lc2x} ${lc2y} ${CX} ${topY} ` +
      `C ${rc1x} ${rc1y} ${rc2x} ${rc2y} ${rx} ${hairlineY} ` +
      `A ${sideHX} ${(hairlineY - headTop) * 0.68} 0 0 0 ${lx} ${hairlineY} Z`
    );
  }

  switch (preset) {
    // ── 0: Buzz Cut — thin skin-hugging cap, no distinct bang ──────────────
    case 0: return (
      <Path d={cap(3)} fill={color} />
    );

    // ── 1: Short Crop — slight volume with a swept front detail ────────────
    case 1: {
      const topY = headTop - 11;
      return (
        <G>
          <Path d={cap(11)} fill={color} />
          {/* Swept side-to-side stroke showing texture */}
          <Path
            d={`M ${CX - sideHX + 8} ${hairlineY + 1} Q ${CX + 5} ${topY + 10} ${CX + sideHX - 10} ${hairlineY + 3}`}
            stroke={dark} strokeWidth={4.5} fill="none" strokeLinecap="round"
          />
        </G>
      );
    }

    // ── 2: Medium — more volume, natural side coverage + forehead bangs ────
    case 2: {
      const topY  = headTop - 17;
      const bangY = hairlineY + 9;          // bangs dip slightly below hairline
      const lx    = CX - sideHX - 3;
      const rx    = CX + sideHX + 3;
      return (
        <G>
          {/* Main cap with bangs that dip onto forehead */}
          <Path
            d={
              `M ${lx} ${hairlineY + 2} ` +
              `C ${CX - headRX - 5} ${H_CY - headRY * 0.72} ${CX - headRX * 0.24} ${topY + 1} ${CX} ${topY} ` +
              `C ${CX + headRX * 0.24} ${topY + 1} ${CX + headRX + 5} ${H_CY - headRY * 0.72} ${rx} ${hairlineY + 2} ` +
              `Q ${CX + sideHX} ${bangY + 2} ${CX} ${bangY + 4} ` +
              `Q ${CX - sideHX} ${bangY + 2} ${lx} ${hairlineY + 2} Z`
            }
            fill={color}
          />
          {/* Subtle highlight stripe along crown */}
          <Path
            d={`M ${CX - headRX * 0.38} ${topY + 5} Q ${CX} ${topY + 1} ${CX + headRX * 0.38} ${topY + 5}`}
            stroke={light} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.35}
          />
        </G>
      );
    }

    // ── 3: Long — cap + centre part + side panels falling past hairline ────
    case 3: {
      const topY = headTop - 13;
      return (
        <G>
          <Path d={cap(13)} fill={color} />
          {/* Centre part line */}
          <Path
            d={`M ${CX} ${topY + 2} L ${CX} ${hairlineY + 10}`}
            stroke={dark} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55}
          />
          {/* Side panels that frame the face */}
          <Path
            d={`M ${CX - sideHX - 5} ${hairlineY} C ${CX - headRX - 9} ${H_CY + 6} ${CX - headRX - 11} ${H_CY + 26} ${CX - headRX - 5} ${H_CY + 42}`}
            stroke={color} strokeWidth={10} fill="none" strokeLinecap="round"
          />
          <Path
            d={`M ${CX + sideHX + 5} ${hairlineY} C ${CX + headRX + 9} ${H_CY + 6} ${CX + headRX + 11} ${H_CY + 26} ${CX + headRX + 5} ${H_CY + 42}`}
            stroke={color} strokeWidth={10} fill="none" strokeLinecap="round"
          />
        </G>
      );
    }

    // ── 4: Curly — rounded puff cloud ───────────────────────────────────────
    case 4: {
      const topY  = headTop - 24;
      const midY  = (hairlineY + topY) / 2;
      const puffH = (hairlineY - topY) * 0.58 + 8;
      return (
        <G>
          {/* Core afro-style mass */}
          <Ellipse cx={CX} cy={midY} rx={headRX + 15} ry={puffH} fill={color} />
          {/* Bumpy edge puffs across the top crown */}
          {([-28, -16, -4, 8, 20, 30] as number[]).map((dx) => (
            <Circle key={dx} cx={CX + dx} cy={topY + 5} r={8} fill={color} />
          ))}
          {([-34, -20, 20, 34] as number[]).map((dx) => (
            <Circle key={dx} cx={CX + dx} cy={topY + 14} r={6.5} fill={color} />
          ))}
          {/* Inner depth shadow */}
          <Ellipse cx={CX} cy={midY + 3} rx={headRX + 5} ry={puffH * 0.52} fill={dark} opacity={0.14} />
        </G>
      );
    }

    // ── 5: Braids — neat cap with centre part ──────────────────────────────
    case 5: {
      const topY = headTop - 9;
      return (
        <G>
          <Path d={cap(9)} fill={color} />
          {/* Centre part */}
          <Path
            d={`M ${CX} ${topY + 2} L ${CX} ${hairlineY + 10}`}
            stroke={dark} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.5}
          />
          {/* Braid texture lines either side of part */}
          <Path d={`M ${CX - 5} ${topY + 6} C ${CX - 9} ${topY + 16} ${CX - 7} ${hairlineY - 3} ${CX - 5} ${hairlineY + 7}`}
            stroke={dark} strokeWidth={1.5} fill="none" opacity={0.38} />
          <Path d={`M ${CX + 5} ${topY + 6} C ${CX + 9} ${topY + 16} ${CX + 7} ${hairlineY - 3} ${CX + 5} ${hairlineY + 7}`}
            stroke={dark} strokeWidth={1.5} fill="none" opacity={0.38} />
        </G>
      );
    }

    // ── 6: Mohawk — narrow rounded fin, shaved sides ───────────────────────
    case 6: {
      const topY  = headTop - 32;
      const halfW = 7;
      return (
        <G>
          {/* Fin shape — bezier curves all the way, no straight sides */}
          <Path
            d={
              `M ${CX - halfW} ${hairlineY + 2} ` +
              `C ${CX - halfW - 1} ${H_CY - headRY * 0.52} ${CX - halfW + 4} ${topY + 10} ${CX} ${topY} ` +
              `C ${CX + halfW - 4} ${topY + 10} ${CX + halfW + 1} ${H_CY - headRY * 0.52} ${CX + halfW} ${hairlineY + 2} ` +
              `Q ${CX} ${hairlineY + 6} ${CX - halfW} ${hairlineY + 2} Z`
            }
            fill={color}
          />
          {/* Ridge shadow down the centre */}
          <Path
            d={`M ${CX} ${hairlineY + 1} C ${CX} ${H_CY - headRY * 0.4} ${CX} ${topY + 12} ${CX} ${topY + 3}`}
            stroke={dark} strokeWidth={1.8} fill="none" opacity={0.42}
          />
          {/* Shaved-side stubble dots */}
          <Ellipse cx={CX - sideHX * 0.52} cy={hairlineY - 1} rx={sideHX * 0.40} ry={3} fill={color} opacity={0.26} />
          <Ellipse cx={CX + sideHX * 0.52} cy={hairlineY - 1} rx={sideHX * 0.40} ry={3} fill={color} opacity={0.26} />
        </G>
      );
    }

    // ── 9: Ponytail — clean front cap, all hair pulled back ────────────────
    case 9: return (
      <Path d={cap(8)} fill={color} />
    );

    // ── 7: Shaved — just a faint shadow at crown ────────────────────────────
    case 7:
    default: return (
      <Ellipse cx={CX} cy={headTop + 4} rx={headRX + 2} ry={6} fill={darken(color, 30)} opacity={0.18} />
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
    case 1: return (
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
    case 2: return (
      <Path d={`M ${CX - 9} ${mouthY - 3} C ${CX - 7} ${mouthY - 7} ${CX - 2} ${mouthY - 6} ${CX} ${mouthY - 4} C ${CX + 2} ${mouthY - 6} ${CX + 7} ${mouthY - 7} ${CX + 9} ${mouthY - 3}`} fill={hairColor} />
    );
    case 3: return (
      <G>
        <Path d={`M ${CX - 9} ${mouthY - 3} C ${CX - 7} ${mouthY - 7} ${CX - 2} ${mouthY - 6} ${CX} ${mouthY - 4} C ${CX + 2} ${mouthY - 6} ${CX + 7} ${mouthY - 7} ${CX + 9} ${mouthY - 3}`} fill={hairColor} />
        <Ellipse cx={CX} cy={chinY + 2} rx={6} ry={5} fill={hairColor} />
        <Rect x={CX - 2} y={mouthY + 2} width={4} height={chinY - mouthY - 2} fill={hairColor} />
      </G>
    );
    case 4: return (
      <Path d={`M ${CX - headRX + 6} ${H_CY + 16} C ${CX - headRX + 2} ${jawY} ${CX - 10} ${chinY + 4} ${CX} ${chinY + 6} C ${CX + 10} ${chinY + 4} ${CX + headRX - 2} ${jawY} ${CX + headRX - 6} ${H_CY + 16} C ${CX + headRX - 10} ${H_CY + 8} ${CX - headRX + 10} ${H_CY + 8} ${CX - headRX + 6} ${H_CY + 16} Z`} fill={hairColor} opacity={0.88} />
    );
    default: return null;
  }
}

// ─── Torso paths ──────────────────────────────────────────────────────────────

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
      `C ${rw + 2} ${WAIST_Y - 8} ${rs + 2} ${SH_Y + 16} ${rs} ${SH_Y} Z`,
    ].join(" ");
  }
  return [
    `M ${ls} ${SH_Y}`,
    `C ${ls - 4} ${WAIST_Y - 14} ${lw - 4} ${WAIST_Y} ${lw} ${WAIST_Y}`,
    `C ${lw} ${WAIST_Y + 6} ${lh + 2} ${HIP_Y - 4} ${lh} ${HIP_Y}`,
    `L ${rh} ${HIP_Y}`,
    `C ${rh - 2} ${HIP_Y - 4} ${rw} ${WAIST_Y + 6} ${rw} ${WAIST_Y}`,
    `C ${rw + 4} ${WAIST_Y} ${rs + 4} ${WAIST_Y - 14} ${rs} ${SH_Y} Z`,
  ].join(" ");
}

function legPath(geo: BodyGeo, side: "left" | "right"): string {
  const s = side === "left" ? -1 : 1;
  const hx = CX + s * geo.hipHW * 0.52;
  const tw = geo.thighHW, cw = geo.calfHW;
  return [
    `M ${hx - tw} ${CROTCH_Y}`,
    `C ${hx - tw - 1} ${KNEE_Y - 12} ${hx - cw - 1} ${KNEE_Y} ${hx - cw} ${KNEE_Y}`,
    `C ${hx - cw + 1} ${KNEE_Y + 10} ${hx - cw + 1} ${ANKLE_Y - 4} ${hx - cw + 2} ${ANKLE_Y}`,
    `L ${hx + cw - 2} ${ANKLE_Y}`,
    `C ${hx + cw - 1} ${ANKLE_Y - 4} ${hx + cw - 1} ${KNEE_Y + 10} ${hx + cw} ${KNEE_Y}`,
    `C ${hx + cw + 1} ${KNEE_Y} ${hx + tw + 1} ${KNEE_Y - 12} ${hx + tw} ${CROTCH_Y} Z`,
  ].join(" ");
}

// ─── Main SVG figure ──────────────────────────────────────────────────────────

function HumanSvgAvatar({ avatar, svgW, svgH }: { avatar: Avatar; svgW: number; svgH: number }) {
  // ── Preset lookups ────────────────────────────────────────────────────────
  const head    = HEAD_PRESETS[Math.min(avatar.headPreset    ?? 1, HEAD_PRESETS.length    - 1)];
  const bodyP   = BODY_PRESETS[Math.min(avatar.bodyPreset    ?? 1, BODY_PRESETS.length    - 1)];
  const eyeP    = EYE_PRESETS[Math.min(avatar.eyePreset      ?? 0, EYE_PRESETS.length     - 1)];
  const browP   = EYEBROW_PRESETS[Math.min(avatar.eyebrowPreset ?? 0, EYEBROW_PRESETS.length - 1)];
  const noseP   = NOSE_PRESETS[Math.min(avatar.nosePreset    ?? 1, NOSE_PRESETS.length    - 1)];
  const mouthP  = MOUTH_PRESETS[Math.min(avatar.mouthPreset  ?? 1, MOUTH_PRESETS.length   - 1)];
  const hairP   = HAIR_PRESETS[Math.min(avatar.hairPreset    ?? 1, HAIR_PRESETS.length    - 1)];
  const outfitP = OUTFIT_PRESETS[Math.min(avatar.outfitPreset ?? 0, OUTFIT_PRESETS.length  - 1)];

  const isFem    = avatar.gender === "feminine";
  const isNeutral = avatar.gender === "neutral";
  const geo: BodyGeo =
    isFem    ? bodyP.feminine  :
    isNeutral ? bodyP.neutral   :
    bodyP.masculine;

  // ── Head geometry (per preset) ────────────────────────────────────────────
  const headRX  = head.rx;
  const headRY  = head.ry;
  const headTop = H_CY - headRY;
  const headBot = H_CY + headRY;
  const NECK_TOP = headBot - 6;
  const NECK_BOT = NECK_TOP + 20;

  // ── Face feature Y-positions ──────────────────────────────────────────────
  const eyeY   = H_CY + 4;
  const noseY  = eyeY + 14;
  const mouthY = noseY + 10;
  const browY  = eyeY - BROW_GAP;
  const browW  = eyeP.rx * browP.widthRatio;

  // ── Colours ───────────────────────────────────────────────────────────────
  const skin     = avatar.skinTone;
  const skinDark = darken(skin, 14);
  const gear     = avatar.gearColor;
  const gearDark = darken(gear, 28);

  // ── Shorts/bottom geometry ────────────────────────────────────────────────
  const shortsLengthMap: Record<string, number> = {
    "briefs":       14,
    "short-shorts": 28,
    "shorts":       46,
    "long-shorts":  62,
  };
  const shortsLen = shortsLengthMap[outfitP.bottom] ?? 46;

  const shortsColorMap: Record<string, string> = {
    "gear":  gear,
    "dark":  gearDark,
    "black": "#1C1C1C",
    "skin":  skin,
  };
  const shortsColor = shortsColorMap[outfitP.pantsColor] ?? gearDark;

  // ── Eye shape ─────────────────────────────────────────────────────────────
  const eyeRX = eyeP.rx;
  const eyeRY = eyeP.ry;

  const facialHair = avatar.facialHair ?? 0;
  const bgPreset   = avatar.background ?? 0;

  // Unique IDs per instance to prevent gradient conflicts when multiple SVGs share a page
  const uid = React.useRef(`av${Math.random().toString(36).slice(2, 7)}`).current;
  const skinGradId = `${uid}_skin`;
  const gearGradId = `${uid}_gear`;

  return (
    <Svg width={svgW} height={svgH} viewBox={`0 0 ${VB_W} ${VB_H}`}>
      <Defs>
        <RadialGradient id={skinGradId} cx="40%" cy="32%" r="60%">
          <Stop offset="0%" stopColor={lighten(skin, 18)} />
          <Stop offset="100%" stopColor={skin} />
        </RadialGradient>
        <RadialGradient id={gearGradId} cx="50%" cy="25%" r="75%">
          <Stop offset="0%" stopColor={lighten(gear, 14)} />
          <Stop offset="100%" stopColor={gear} />
        </RadialGradient>
      </Defs>

      {/* ── Stage background ── */}
      <StageBackground preset={bgPreset} />

      {/* ── Back hair (behind everything) ── */}
      {hairP.hasBack && (
        <HairBack preset={avatar.hairPreset} color={avatar.hairColor}
          headRX={headRX} headRY={headRY} headTop={headTop} headBot={headBot} />
      )}

      {/* ── Legs (skin tone — shorts overlay drawn later) ── */}
      <Path d={legPath(geo, "left")}  fill={skin} />
      <Path d={legPath(geo, "right")} fill={skin} />

      {/* Knee definition */}
      <Ellipse cx={CX - geo.hipHW * 0.52} cy={KNEE_Y} rx={geo.calfHW + 2} ry={geo.calfHW + 1.5} fill={darken(skin, 10)} />
      <Ellipse cx={CX + geo.hipHW * 0.52} cy={KNEE_Y} rx={geo.calfHW + 2} ry={geo.calfHW + 1.5} fill={darken(skin, 10)} />

      {/* ── Shoes ── */}
      {(["left", "right"] as const).map((side) => {
        const s  = side === "left" ? -1 : 1;
        const ax = CX + s * geo.hipHW * 0.52;
        const sw = geo.calfHW * 1.8 + 4;
        const sx = side === "left" ? ax - sw * 0.65 : ax - sw * 0.35;
        return (
          <G key={side}>
            <Rect x={sx} y={ANKLE_Y + 1} width={sw} height={FOOT_Y - ANKLE_Y + 4} rx={5} fill="#1C1C1C" />
            <Rect x={sx} y={FOOT_Y + 3}  width={sw} height={3}                     rx={1.5} fill="#333" />
          </G>
        );
      })}

      {/* ── Shorts overlay (drawn over legs) ── */}
      <Path
        d={[
          `M ${CX - geo.hipHW - 3} ${CROTCH_Y - 2}`,
          `L ${CX - geo.hipHW - 3} ${CROTCH_Y + shortsLen}`,
          `Q ${CX - geo.hipHW * 0.52} ${CROTCH_Y + shortsLen + 4} ${CX - geo.hipHW * 0.52} ${CROTCH_Y + shortsLen + 4}`,
          `Q ${CX} ${CROTCH_Y + shortsLen + 6} ${CX + geo.hipHW * 0.52} ${CROTCH_Y + shortsLen + 4}`,
          `Q ${CX + geo.hipHW + 3} ${CROTCH_Y + shortsLen + 4} ${CX + geo.hipHW + 3} ${CROTCH_Y + shortsLen}`,
          `L ${CX + geo.hipHW + 3} ${CROTCH_Y - 2} Z`,
        ].join(" ")}
        fill={shortsColor}
      />
      {/* Shorts inseam line */}
      <Line x1={CX} y1={CROTCH_Y - 2} x2={CX} y2={CROTCH_Y + shortsLen - 6} stroke={darken(shortsColor, 16)} strokeWidth={1.5} opacity={0.6} />

      {/* ── Arms ── */}
      {(["left", "right"] as const).map((side) => {
        const s  = side === "left" ? -1 : 1;
        const ax = CX + s * geo.shHW;
        const aw = geo.upperArmW;
        const fw = geo.foreArmW;

        // Sleeve style determines upper arm colour
        const sleeveColor = outfitP.sleeve === "none" ? skin : gear;
        const capEndY     = outfitP.sleeve === "cap" ? SH_Y + 18 : ELB_Y;
        const capSkinFrom = outfitP.sleeve === "cap" ? SH_Y + 18 : outfitP.sleeve === "none" ? SH_Y + 4 : ELB_Y;

        return (
          <G key={side}>
            {/* Sleeve portion (jersey color for "short"/"cap"; skin for "none") */}
            <Path
              d={[
                `M ${ax + s * 2} ${SH_Y + 4}`,
                `C ${ax + s * (aw + 2)} ${SH_Y + 8} ${ax + s * (aw + 4)} ${capEndY - 10} ${ax + s * aw} ${capEndY}`,
                `L ${ax - s * 2} ${capEndY}`,
                `C ${ax - s * 2} ${capEndY - 10} ${ax - s * 2} ${SH_Y + 10} ${ax - s * 2} ${SH_Y + 4} Z`,
              ].join(" ")}
              fill={sleeveColor}
            />

            {/* Remaining upper arm in skin (for cap sleeves) */}
            {outfitP.sleeve === "cap" && (
              <Path
                d={[
                  `M ${ax + s * aw} ${SH_Y + 18}`,
                  `C ${ax + s * (aw + 2)} ${SH_Y + 28} ${ax + s * (aw + 2)} ${ELB_Y - 10} ${ax + s * aw} ${ELB_Y}`,
                  `L ${ax - s * 2} ${ELB_Y}`,
                  `C ${ax - s * 2} ${ELB_Y - 10} ${ax - s * 2} ${SH_Y + 24} ${ax - s * 2} ${SH_Y + 18} Z`,
                ].join(" ")}
                fill={skin}
              />
            )}

            {/* Forearm (skin) */}
            <Path
              d={[
                `M ${ax + s * (aw - 1)} ${ELB_Y}`,
                `C ${ax + s * fw} ${ELB_Y + 10} ${ax + s * fw} ${HAND_Y - 6} ${ax + s * (fw - 2)} ${HAND_Y}`,
                `L ${ax - s * 2} ${HAND_Y}`,
                `C ${ax - s * 3} ${HAND_Y - 6} ${ax - s * 3} ${ELB_Y + 10} ${ax - s * 2} ${ELB_Y} Z`,
              ].join(" ")}
              fill={skin}
            />
            {/* Hand */}
            <Ellipse cx={ax + s * (fw * 0.5 - 1)} cy={HAND_Y + 3} rx={fw * 0.7} ry={4} fill={skin} />

            {/* Sleeve stripe detail */}
            {outfitP.hasStripes && outfitP.sleeve !== "none" && (
              <Path
                d={`M ${ax + s * (aw * 0.5)} ${SH_Y + 6} L ${ax + s * (aw * 0.5)} ${capEndY - 8}`}
                stroke="rgba(255,255,255,0.2)" strokeWidth={2.5}
              />
            )}
          </G>
        );
      })}

      {/* ── Torso ── */}
      <Path d={torsoPath(geo, isFem)} fill={`url(#${gearGradId})`} />

      {/* Sleeveless armhole cutout (visual only — skin shows through on sides) */}
      {outfitP.sleeve === "none" && (
        <G>
          <Path d={`M ${CX - geo.shHW - 2} ${SH_Y + 2} C ${CX - geo.shHW + 8} ${SH_Y + 2} ${CX - geo.waistHW - 2} ${SH_Y + 24} ${CX - geo.waistHW} ${WAIST_Y}`} stroke={lighten(gear, 10)} strokeWidth={2} fill="none" opacity={0.5} />
          <Path d={`M ${CX + geo.shHW + 2} ${SH_Y + 2} C ${CX + geo.shHW - 8} ${SH_Y + 2} ${CX + geo.waistHW + 2} ${SH_Y + 24} ${CX + geo.waistHW} ${WAIST_Y}`} stroke={lighten(gear, 10)} strokeWidth={2} fill="none" opacity={0.5} />
        </G>
      )}

      {/* Center stripe / chest detail */}
      <Path d={`M ${CX - 5} ${SH_Y} L ${CX - 5} ${HIP_Y} L ${CX + 5} ${HIP_Y} L ${CX + 5} ${SH_Y} Z`} fill="rgba(255,255,255,0.09)" />

      {/* Jersey number box */}
      {outfitP.hasNumber && (
        <G>
          <Rect x={CX - 10} y={WAIST_Y - 24} width={20} height={16} rx={2} fill="rgba(255,255,255,0.18)" />
          <Line x1={CX - 3} y1={WAIST_Y - 22} x2={CX - 3} y2={WAIST_Y - 10} stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
          <Line x1={CX + 3} y1={WAIST_Y - 22} x2={CX + 3} y2={WAIST_Y - 10} stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
        </G>
      )}

      {/* Side stripes on torso */}
      {outfitP.hasStripes && (
        <G>
          <Path d={`M ${CX - geo.shHW + 8} ${SH_Y + 4} L ${CX - geo.waistHW + 4} ${WAIST_Y}`} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
          <Path d={`M ${CX + geo.shHW - 8} ${SH_Y + 4} L ${CX + geo.waistHW - 4} ${WAIST_Y}`} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
        </G>
      )}

      {/* ── Collar ── */}
      {outfitP.collar === "v" && (
        <Path d={`M ${CX - 12} ${SH_Y} L ${CX} ${SH_Y + 20} L ${CX + 12} ${SH_Y}`} stroke={darken(gear, 18)} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      )}
      {outfitP.collar === "wide" && (
        <Path d={`M ${CX - 20} ${SH_Y} Q ${CX} ${SH_Y + 10} ${CX + 20} ${SH_Y}`} stroke={darken(gear, 18)} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      )}
      {outfitP.collar === "crew" && (
        <Path d={`M ${CX - 12} ${SH_Y} Q ${CX} ${SH_Y + 16} ${CX + 12} ${SH_Y} L ${CX + 10} ${SH_Y - 1} Q ${CX} ${SH_Y + 13} ${CX - 10} ${SH_Y - 1} Z`} fill={darken(gear, 18)} />
      )}

      {/* Shoulder seams */}
      <Path d={`M ${CX - geo.shHW} ${SH_Y} L ${CX - geo.shHW + 6} ${SH_Y + 18}`} stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} />
      <Path d={`M ${CX + geo.shHW} ${SH_Y} L ${CX + geo.shHW - 6} ${SH_Y + 18}`} stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} />

      {/* Feminine bust shaping */}
      {isFem && (
        <G>
          <Path d={`M ${CX - 4} ${SH_Y + 20} C ${CX - 14} ${SH_Y + 24} ${CX - 16} ${SH_Y + 34} ${CX - 8} ${SH_Y + 36} C ${CX - 2} ${SH_Y + 38} ${CX} ${SH_Y + 32} ${CX} ${SH_Y + 30}`} fill={gearDark} opacity={0.45} />
          <Path d={`M ${CX + 4} ${SH_Y + 20} C ${CX + 14} ${SH_Y + 24} ${CX + 16} ${SH_Y + 34} ${CX + 8} ${SH_Y + 36} C ${CX + 2} ${SH_Y + 38} ${CX} ${SH_Y + 32} ${CX} ${SH_Y + 30}`} fill={gearDark} opacity={0.45} />
        </G>
      )}

      {/* ── Neck ── */}
      <Path d={`M ${CX - NECK_HW} ${NECK_TOP + 4} L ${CX - NECK_HW - 1} ${NECK_BOT} Q ${CX} ${NECK_BOT + 3} ${CX + NECK_HW + 1} ${NECK_BOT} L ${CX + NECK_HW} ${NECK_TOP + 4} Z`} fill={skin} />

      {/* ── Head ── */}
      <Ellipse cx={CX} cy={H_CY} rx={headRX} ry={headRY} fill={`url(#${skinGradId})`} />
      <Ellipse cx={CX} cy={headBot - 10} rx={headRX - 8} ry={8} fill={skinDark} opacity={0.15} />
      {head.chinOffset > 0 && (
        <Ellipse cx={CX} cy={headBot - 2} rx={headRX - head.chinOffset * 4} ry={head.chinOffset + 2} fill={skin} opacity={0.5} />
      )}

      {/* ── Ears ── */}
      <Ellipse cx={CX - headRX - 1} cy={H_CY + 6} rx={5} ry={7} fill={skin} stroke={skinDark} strokeWidth={0.6} />
      <Ellipse cx={CX + headRX + 1} cy={H_CY + 6} rx={5} ry={7} fill={skin} stroke={skinDark} strokeWidth={0.6} />

      {/* ── Eyebrows ── */}
      <Path d={`M ${CX - EYE_SEP - browW + 2} ${browY} Q ${CX - EYE_SEP} ${browY + browP.arch} ${CX - EYE_SEP + browW - 2} ${browY}`} stroke={avatar.hairColor} strokeWidth={browP.thickness} fill="none" strokeLinecap="round" />
      <Path d={`M ${CX + EYE_SEP - browW + 2} ${browY} Q ${CX + EYE_SEP} ${browY + browP.arch} ${CX + EYE_SEP + browW - 2} ${browY}`} stroke={avatar.hairColor} strokeWidth={browP.thickness} fill="none" strokeLinecap="round" />

      {/* ── Eyes ── */}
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

      {/* Cheek blush */}
      {isFem && (
        <G>
          <Ellipse cx={CX - EYE_SEP - 5} cy={eyeY + 10} rx={7} ry={4.5} fill="rgba(255,100,100,0.13)" />
          <Ellipse cx={CX + EYE_SEP + 5} cy={eyeY + 10} rx={7} ry={4.5} fill="rgba(255,100,100,0.13)" />
        </G>
      )}

      {/* ── Nose ── */}
      <Path
        d={`M ${CX - noseP.width} ${noseY - noseP.height} C ${CX - noseP.width - 2} ${noseY} ${CX - noseP.width - 1} ${noseY + 2} ${CX} ${noseY + 2} C ${CX + noseP.width + 1} ${noseY + 2} ${CX + noseP.width + 2} ${noseY} ${CX + noseP.width} ${noseY - noseP.height}`}
        stroke={skinDark} strokeWidth={1.2} fill="none" strokeLinecap="round"
      />
      <Circle cx={CX - noseP.width} cy={noseY + 1} r={1.1} fill={skinDark} opacity={0.45} />
      <Circle cx={CX + noseP.width} cy={noseY + 1} r={1.1} fill={skinDark} opacity={0.45} />

      {/* ── Mouth ── */}
      {isFem ? (
        <G>
          <Path d={`M ${CX - mouthP.width} ${mouthY} Q ${CX} ${mouthY + mouthP.curve} ${CX + mouthP.width} ${mouthY}`} stroke={skinDark} strokeWidth={1.4} fill="none" strokeLinecap="round" />
          <Path d={`M ${CX - mouthP.width + 2} ${mouthY + 1} Q ${CX} ${mouthY + mouthP.curve - 1} ${CX + mouthP.width - 2} ${mouthY + 1}`} stroke="rgba(180,80,80,0.32)" strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      ) : (
        <Path d={`M ${CX - mouthP.width} ${mouthY} Q ${CX} ${mouthY + mouthP.curve} ${CX + mouthP.width} ${mouthY}`} stroke={skinDark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      )}

      {/* ── Facial hair ── */}
      {!isFem && facialHair > 0 && (
        <FacialHair style={facialHair} hairColor={avatar.hairColor} mouthY={mouthY} headBot={headBot} headRX={headRX} />
      )}

      {/* ── Front hair ── */}
      {hairP.hasFront && (
        <HairFront preset={avatar.hairPreset} color={avatar.hairColor}
          headRX={headRX} headRY={headRY} headTop={headTop} headBot={headBot} />
      )}

      {/* ── Sport equipment (goggles on head; other items at hand) ── */}
      <Equipment type={outfitP.equipment} geo={geo} skin={skin} />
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
  const colors    = useColors();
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
        <HumanSvgAvatar avatar={avatar} svgW={px} svgH={pH} />
      </Animated.View>
    </View>
  );
}

import React from "react";
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Polygon,
  Rect,
} from "react-native-svg";

function dk(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, ((n >> 16) & 0xff) - 50);
  const g = Math.max(0, ((n >> 8) & 0xff) - 50);
  const b = Math.max(0, (n & 0xff) - 50);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function lt(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, ((n >> 16) & 0xff) + 55);
  const g = Math.min(255, ((n >> 8) & 0xff) + 55);
  const b = Math.min(255, (n & 0xff) + 55);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

type Props = { itemId: string; color: string; size?: number };

export function StoreItemIcon({ itemId, color, size = 56 }: Props) {
  const d = dk(color);
  const l = lt(color);

  const icon = (() => {
    switch (itemId) {

      // ── Performance Jersey: tank top / singlet ──────────────────────────────
      case "jersey_orange":
        return (
          <G>
            <Path d="M 19 9 L 19 16 Q 28 22 37 16 L 37 9 L 41 9 L 46 20 L 40 20 L 40 48 L 16 48 L 16 20 L 10 20 L 15 9 Z" fill={color} />
            <Path d="M 19 9 L 15 9 L 10 20 L 16 20 L 16 48 L 40 48 L 40 20 L 46 20 L 41 9 L 37 9" fill={d} opacity="0.3" />
            <Path d="M 19 16 Q 24 20 28 19 Q 32 20 37 16" stroke={d} strokeWidth="1.5" fill="none" />
            <Line x1="28" y1="22" x2="28" y2="46" stroke={d} strokeWidth="1" opacity="0.4" />
            <Line x1="18" y1="26" x2="22" y2="46" stroke={l} strokeWidth="0.8" opacity="0.3" />
            <Line x1="38" y1="26" x2="34" y2="46" stroke={l} strokeWidth="0.8" opacity="0.3" />
          </G>
        );

      // ── Training Hoodie: hoodie with pocket and hood ──────────────────────────
      case "hoodie_navy":
        return (
          <G>
            <Path d="M 14 26 L 14 48 L 42 48 L 42 26 Q 42 22 36 20 L 32 16 Q 30 12 28 12 Q 26 12 24 16 L 20 20 Q 14 22 14 26 Z" fill={color} />
            <Path d="M 24 16 Q 26 14 28 14 Q 30 14 32 16 L 34 20 Q 30 24 26 24 Q 24 22 24 20 Z" fill={d} />
            <Path d="M 26 24 Q 28 26 30 24" stroke={l} strokeWidth="1" fill="none" />
            <Rect x="19" y="36" width="18" height="9" rx="2" fill={d} opacity="0.5" />
            <Line x1="28" y1="26" x2="28" y2="36" stroke={d} strokeWidth="1" opacity="0.5" />
            <Line x1="24" y1="22" x2="22" y2="28" stroke={l} strokeWidth="1" opacity="0.3" />
            <Line x1="32" y1="22" x2="34" y2="28" stroke={l} strokeWidth="1" opacity="0.3" />
          </G>
        );

      // ── Compression Top: long-sleeve form-fitting shirt ──────────────────────
      case "compression_black":
        return (
          <G>
            <Path d="M 6 18 L 22 16 L 22 48 L 34 48 L 34 16 L 50 18 L 48 28 L 36 26 L 36 48 L 20 48 L 20 26 L 8 28 Z" fill={color} />
            <Path d="M 22 16 L 34 16 Q 32 20 30 20 L 26 20 Q 24 20 22 16 Z" fill={d} opacity="0.6" />
            <Line x1="28" y1="22" x2="28" y2="46" stroke={l} strokeWidth="0.8" opacity="0.3" />
            <Line x1="20" y1="22" x2="8" y2="26" stroke={l} strokeWidth="0.8" opacity="0.3" />
            <Line x1="36" y1="22" x2="48" y2="26" stroke={l} strokeWidth="0.8" opacity="0.3" />
            <Path d="M 20 24 Q 28 28 36 24" stroke={l} strokeWidth="1" fill="none" opacity="0.4" />
          </G>
        );

      // ── Fire Kit Top: red court basketball jersey with number ─────────────────
      case "jersey_red":
        return (
          <G>
            <Path d="M 10 14 L 16 14 L 18 20 L 38 20 L 40 14 L 46 14 L 46 48 L 10 48 Z" fill={color} />
            <Path d="M 10 14 L 16 14 L 18 20 L 10 20 Z" fill={d} opacity="0.5" />
            <Path d="M 46 14 L 40 14 L 38 20 L 46 20 Z" fill={d} opacity="0.5" />
            <Path d="M 18 20 Q 28 14 38 20" stroke={d} strokeWidth="1.5" fill="none" />
            <Path d="M 22 14 Q 28 18 34 14" stroke={l} strokeWidth="1" fill="none" opacity="0.5" />
            <Path d="M 25 28 L 25 42 M 23 30 L 27 30" stroke={l} strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          </G>
        );

      // ── Champion Jersey: gold jersey with star ────────────────────────────────
      case "jersey_gold":
        return (
          <G>
            <Path d="M 10 14 L 16 14 L 18 20 L 38 20 L 40 14 L 46 14 L 46 48 L 10 48 Z" fill={color} />
            <Path d="M 10 14 L 16 14 L 18 20 L 10 20 Z" fill={d} opacity="0.4" />
            <Path d="M 46 14 L 40 14 L 38 20 L 46 20 Z" fill={d} opacity="0.4" />
            <Path d="M 18 20 Q 28 14 38 20" stroke={d} strokeWidth="1.5" fill="none" />
            <Polygon
              points="28,26 29.8,31.5 35.5,31.5 30.9,34.8 32.7,40.3 28,37 23.3,40.3 25.1,34.8 20.5,31.5 26.2,31.5"
              fill={l}
              stroke={d}
              strokeWidth="0.5"
            />
          </G>
        );

      // ── Storm Jersey: purple jersey with lightning bolt ────────────────────────
      case "jersey_purple":
        return (
          <G>
            <Path d="M 10 14 L 16 14 L 18 20 L 38 20 L 40 14 L 46 14 L 46 48 L 10 48 Z" fill={color} />
            <Path d="M 10 14 L 16 14 L 18 20 L 10 20 Z" fill={d} opacity="0.4" />
            <Path d="M 46 14 L 40 14 L 38 20 L 46 20 Z" fill={d} opacity="0.4" />
            <Path d="M 18 20 Q 28 14 38 20" stroke={d} strokeWidth="1.5" fill="none" />
            <Path d="M 31 24 L 25 35 L 29 35 L 25 46 L 33 33 L 29 33 Z" fill={l} opacity="0.95" />
          </G>
        );

      // ── Training Shorts: athletic shorts, front view ──────────────────────────
      case "shorts_black":
        return (
          <G>
            <Rect x="10" y="12" width="36" height="8" rx="2" fill={d} />
            <Path d="M 10 20 L 10 46 Q 10 50 14 50 L 28 50 L 28 20 Z" fill={color} />
            <Path d="M 46 20 L 46 46 Q 46 50 42 50 L 28 50 L 28 20 Z" fill={color} />
            <Line x1="28" y1="20" x2="28" y2="50" stroke={d} strokeWidth="1.5" />
            <Line x1="14" y1="22" x2="12" y2="46" stroke={l} strokeWidth="0.8" opacity="0.25" />
            <Line x1="42" y1="22" x2="44" y2="46" stroke={l} strokeWidth="0.8" opacity="0.25" />
          </G>
        );

      // ── Compression Tights: full-length tights ────────────────────────────────
      case "tights_navy":
        return (
          <G>
            <Rect x="12" y="10" width="32" height="7" rx="2" fill={d} />
            <Path d="M 12 17 L 12 20 L 22 20 L 22 52 Q 22 54 25 54 L 28 54 L 28 17 Z" fill={color} />
            <Path d="M 44 17 L 44 20 L 34 20 L 34 52 Q 34 54 31 54 L 28 54 L 28 17 Z" fill={color} />
            <Line x1="28" y1="17" x2="28" y2="54" stroke={d} strokeWidth="1.5" />
            <Line x1="14" y1="22" x2="22" y2="50" stroke={l} strokeWidth="0.7" opacity="0.3" />
            <Line x1="42" y1="22" x2="34" y2="50" stroke={l} strokeWidth="0.7" opacity="0.3" />
            <Rect x="19" y="50" width="6" height="4" rx="1" fill={d} opacity="0.5" />
            <Rect x="31" y="50" width="6" height="4" rx="1" fill={d} opacity="0.5" />
          </G>
        );

      // ── Recovery Joggers: relaxed tapered pants with cuffs ────────────────────
      case "joggers_gray":
        return (
          <G>
            <Rect x="10" y="10" width="36" height="7" rx="3" fill={d} />
            <Line x1="26" y1="13" x2="30" y2="13" stroke={l} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
            <Path d="M 10 17 L 14 48 Q 14 52 18 52 L 25 52 L 24 17 Z" fill={color} />
            <Path d="M 46 17 L 42 48 Q 42 52 38 52 L 31 52 L 32 17 Z" fill={color} />
            <Line x1="24" y1="17" x2="32" y2="17" stroke={d} strokeWidth="1.5" />
            <Rect x="14" y="48" width="11" height="5" rx="2" fill={d} opacity="0.6" />
            <Rect x="31" y="48" width="11" height="5" rx="2" fill={d} opacity="0.6" />
          </G>
        );

      // ── Speed Shorts: track shorts with contrasting side stripe ───────────────
      case "shorts_green":
        return (
          <G>
            <Rect x="10" y="12" width="36" height="7" rx="2" fill={d} />
            <Path d="M 10 19 L 10 46 Q 10 50 14 50 L 28 50 L 28 19 Z" fill={color} />
            <Path d="M 46 19 L 46 46 Q 46 50 42 50 L 28 50 L 28 19 Z" fill={color} />
            <Line x1="28" y1="19" x2="28" y2="50" stroke={d} strokeWidth="1.5" />
            <Path d="M 10 22 L 14 22 L 14 48 L 10 46 Z" fill="#FFFFFF" opacity="0.5" />
            <Path d="M 46 22 L 42 22 L 42 48 L 46 46 Z" fill="#FFFFFF" opacity="0.5" />
          </G>
        );

      // ── Race Flats: side profile, ultra-minimal shoe ──────────────────────────
      case "shoes_orange":
        return (
          <G>
            <Path d="M 6 34 Q 6 28 12 26 L 40 22 Q 48 22 50 28 L 50 34 Q 46 36 8 36 Z" fill={color} />
            <Path d="M 6 34 Q 6 36 8 36 L 50 36 L 50 34 Z" fill={d} opacity="0.5" />
            <Path d="M 6 36 Q 6 38 8 38 L 50 38 Q 52 38 52 36 L 50 36 L 8 36 Z" fill={d} />
            <Line x1="8" y1="37" x2="50" y2="37" stroke={l} strokeWidth="0.7" opacity="0.3" />
            <Path d="M 10 26 Q 16 20 22 20 Q 30 20 38 22" stroke={l} strokeWidth="1.2" fill="none" opacity="0.5" />
          </G>
        );

      // ── Training Shoes: side profile, athletic trainer ────────────────────────
      case "shoes_black":
        return (
          <G>
            <Path d="M 6 36 Q 6 30 10 28 L 36 24 Q 40 22 44 22 Q 50 22 52 28 L 52 36 Z" fill={color} />
            <Path d="M 8 26 L 34 22 Q 36 22 38 26 L 20 28 Z" fill={l} opacity="0.5" />
            <Path d="M 6 36 L 6 40 Q 6 42 10 42 L 52 42 L 52 36 Z" fill={d} />
            <Line x1="20" y1="26" x2="24" y2="30" stroke={l} strokeWidth="1" opacity="0.5" />
            <Line x1="24" y1="25" x2="28" y2="29" stroke={l} strokeWidth="1" opacity="0.5" />
            <Line x1="28" y1="24" x2="32" y2="28" stroke={l} strokeWidth="1" opacity="0.5" />
            <Path d="M 6 40 Q 6 44 10 44 L 52 44 Q 54 44 54 42 L 52 42 Z" fill={d} opacity="0.6" />
          </G>
        );

      // ── Field Cleats: ankle boot with studs ───────────────────────────────────
      case "cleats_green":
        return (
          <G>
            <Path d="M 8 20 Q 8 14 14 14 L 30 14 Q 34 14 36 18 L 50 24 L 50 40 L 6 40 Q 6 32 8 28 Z" fill={color} />
            <Path d="M 6 40 Q 6 44 10 44 L 50 44 L 50 40 Z" fill={d} />
            <Rect x="10" y="44" width="5" height="5" rx="2" fill={d} />
            <Rect x="20" y="44" width="5" height="5" rx="2" fill={d} />
            <Rect x="30" y="44" width="5" height="5" rx="2" fill={d} />
            <Rect x="40" y="44" width="5" height="5" rx="2" fill={d} />
            <Path d="M 10 20 L 28 18 M 12 24 L 30 22" stroke={l} strokeWidth="1.2" opacity="0.5" strokeLinecap="round" />
          </G>
        );

      // ── Court Kicks: high-top basketball shoe, side view ─────────────────────
      case "shoes_blue":
        return (
          <G>
            <Path d="M 6 40 Q 6 28 10 24 L 20 20 L 20 12 Q 20 10 24 10 L 32 10 Q 36 10 36 14 L 36 22 Q 44 22 50 28 L 50 40 Z" fill={color} />
            <Path d="M 20 10 Q 24 8 28 8 Q 32 8 36 10 L 36 14 L 20 14 Z" fill={l} opacity="0.4" />
            <Path d="M 6 40 L 6 44 Q 6 46 10 46 L 50 46 L 50 40 Z" fill={d} />
            <Line x1="20" y1="20" x2="36" y2="22" stroke={l} strokeWidth="1" opacity="0.4" />
            <Line x1="22" y1="28" x2="34" y2="30" stroke={l} strokeWidth="1" opacity="0.35" />
            <Line x1="22" y1="34" x2="36" y2="36" stroke={l} strokeWidth="1" opacity="0.35" />
          </G>
        );

      // ── Resistance Bands: thick looped band ───────────────────────────────────
      case "bands_orange":
        return (
          <G>
            <Ellipse cx="28" cy="28" rx="22" ry="15" stroke={color} strokeWidth="7" fill="none" />
            <Ellipse cx="28" cy="28" rx="22" ry="15" stroke={d} strokeWidth="1" fill="none" />
            <Ellipse cx="28" cy="28" rx="15" ry="8" stroke={d} strokeWidth="1" fill="none" opacity="0.4" />
            <Path d="M 8 24 Q 6 28 8 32" stroke={l} strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round" />
            <Path d="M 48 24 Q 50 28 48 32" stroke={l} strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round" />
          </G>
        );

      // ── Momentum Bottle: insulated water bottle ───────────────────────────────
      case "bottle_white":
        return (
          <G>
            <Path d="M 20 8 L 22 4 L 34 4 L 36 8 Z" fill={d} />
            <Rect x="20" y="8" width="16" height="4" rx="2" fill={d} />
            <Rect x="18" y="12" width="20" height="38" rx="4" fill={color} />
            <Rect x="18" y="12" width="20" height="5" rx="2" fill={d} opacity="0.4" />
            <Rect x="18" y="36" width="20" height="4" rx="0" fill={d} opacity="0.25" />
            <Line x1="22" y1="20" x2="34" y2="20" stroke={l} strokeWidth="0.8" opacity="0.4" />
            <Line x1="22" y1="24" x2="34" y2="24" stroke={l} strokeWidth="0.8" opacity="0.4" />
            <Line x1="22" y1="28" x2="34" y2="28" stroke={l} strokeWidth="0.8" opacity="0.4" />
          </G>
        );

      // ── Training Earbuds: TWS buds with charging case ─────────────────────────
      case "earbuds_black":
        return (
          <G>
            <Rect x="14" y="34" width="28" height="18" rx="8" fill={color} />
            <Rect x="14" y="34" width="28" height="5" rx="4" fill={l} opacity="0.2" />
            <Line x1="28" y1="34" x2="28" y2="52" stroke={d} strokeWidth="1" opacity="0.5" />
            <Circle cx="21" cy="43" r="5" fill={d} />
            <Circle cx="21" cy="43" r="2.5" fill={l} opacity="0.4" />
            <Circle cx="35" cy="43" r="5" fill={d} />
            <Circle cx="35" cy="43" r="2.5" fill={l} opacity="0.4" />
            <Path d="M 19 20 Q 18 28 21 34" stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <Circle cx="19" cy="18" r="6" fill={color} />
            <Circle cx="19" cy="18" r="3" fill={d} />
            <Path d="M 37 20 Q 38 28 35 34" stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <Circle cx="37" cy="18" r="6" fill={color} />
            <Circle cx="37" cy="18" r="3" fill={d} />
          </G>
        );

      // ── Lifting Gloves: fingerless gym gloves ─────────────────────────────────
      case "gloves_white":
        return (
          <G>
            <Path d="M 14 30 L 14 50 Q 14 54 18 54 L 38 54 Q 42 54 42 50 L 42 30 Z" fill={color} />
            <Path d="M 16 30 L 14 30 L 14 36 L 16 36 Z" fill={color} />
            <Rect x="14" y="46" width="28" height="4" rx="2" fill={d} opacity="0.4" />
            <Path d="M 16 30 L 16 22 Q 16 18 20 18 Q 24 18 24 22 L 24 30" fill={color} stroke={d} strokeWidth="1" />
            <Path d="M 24 30 L 24 20 Q 24 16 28 16 Q 32 16 32 20 L 32 30" fill={color} stroke={d} strokeWidth="1" />
            <Path d="M 32 30 L 32 20 Q 32 16 36 16 Q 40 16 40 20 L 40 30" fill={color} stroke={d} strokeWidth="1" />
            <Path d="M 40 30 L 40 24 Q 40 20 43 20 Q 46 20 46 24 L 46 34 L 42 34 L 42 30" fill={color} stroke={d} strokeWidth="1" />
            <Ellipse cx="28" cy="38" rx="8" ry="5" fill={d} opacity="0.3" />
          </G>
        );

      // ── Sport Watch: GPS fitness tracker ──────────────────────────────────────
      case "watch_yellow":
        return (
          <G>
            <Rect x="20" y="4" width="16" height="8" rx="3" fill={d} />
            <Rect x="20" y="44" width="16" height="8" rx="3" fill={d} />
            <Rect x="12" y="14" width="32" height="28" rx="8" fill={color} />
            <Rect x="14" y="16" width="28" height="24" rx="6" fill={d} opacity="0.6" />
            <Line x1="16" y1="24" x2="40" y2="24" stroke={l} strokeWidth="1" opacity="0.5" />
            <Path d="M 24 32 L 27 29 L 30 34 L 33 26" stroke={l} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </G>
        );

      // ── Gym Towel: folded microfiber towel ────────────────────────────────────
      case "towel_purple":
        return (
          <G>
            <Path d="M 8 18 Q 8 14 12 14 L 44 14 Q 48 14 48 18 L 48 42 Q 48 46 44 46 L 12 46 Q 8 46 8 42 Z" fill={color} />
            <Path d="M 8 18 L 48 18 L 48 24 L 8 24 Z" fill={d} opacity="0.4" />
            <Line x1="8" y1="30" x2="48" y2="30" stroke={d} strokeWidth="1" opacity="0.3" />
            <Line x1="8" y1="36" x2="48" y2="36" stroke={d} strokeWidth="1" opacity="0.3" />
            <Line x1="8" y1="42" x2="48" y2="42" stroke={d} strokeWidth="1" opacity="0.3" />
            <Path d="M 8 18 Q 8 14 12 14 L 44 14 Q 48 14 48 18 L 48 24 L 8 24 Z" fill={l} opacity="0.25" />
          </G>
        );

      // ── Champion Bundle: gold medal with star and ribbon ──────────────────────
      case "set_champion":
        return (
          <G>
            <Rect x="24" y="4" width="8" height="12" rx="2" fill={d} />
            <Path d="M 20 4 L 28 10 L 36 4 Z" fill={color} />
            <Circle cx="28" cy="36" r="18" fill={color} />
            <Circle cx="28" cy="36" r="15" fill={d} opacity="0.3" />
            <Polygon
              points="28,22 30.5,30 39,30 32.5,35 35,43 28,38 21,43 23.5,35 17,30 25.5,30"
              fill={l}
            />
          </G>
        );

      // ── Fire Kit Bundle: stylized flame ──────────────────────────────────────
      case "set_fire":
        return (
          <G>
            <Path d="M 28 6 Q 34 14 36 22 Q 40 16 38 10 Q 46 18 46 30 Q 46 44 28 52 Q 10 44 10 30 Q 10 18 18 10 Q 16 16 20 22 Q 22 14 28 6 Z" fill={color} />
            <Path d="M 28 18 Q 32 24 32 30 Q 34 26 32 22 Q 36 28 36 34 Q 36 42 28 46 Q 20 42 20 34 Q 20 28 24 22 Q 22 26 24 30 Q 24 24 28 18 Z" fill={l} opacity="0.5" />
          </G>
        );

      // ── Stealth Bundle: geometric all-black diamond with eye slit ─────────────
      case "set_stealth":
        return (
          <G>
            <Polygon points="28,4 52,28 28,52 4,28" fill={color} />
            <Polygon points="28,10 46,28 28,46 10,28" fill={d} opacity="0.5" />
            <Path d="M 14 28 Q 28 20 42 28 Q 28 36 14 28 Z" fill={l} opacity="0.6" />
            <Ellipse cx="28" cy="28" rx="5" ry="3" fill={d} opacity="0.9" />
          </G>
        );

      // ── Storm Bundle: bold lightning bolt ────────────────────────────────────
      case "set_storm":
        return (
          <G>
            <Path d="M 32 4 L 16 30 L 24 30 L 20 52 L 40 24 L 31 24 Z" fill={color} />
            <Path d="M 32 4 L 24 22 L 31 22 L 24 40 L 36 26 L 28 26 Z" fill={l} opacity="0.4" />
          </G>
        );

      // ── Olympic Track: aerial oval running track ──────────────────────────────
      case "env_track":
        return (
          <G>
            <Ellipse cx="28" cy="30" rx="24" ry="18" fill={color} />
            <Ellipse cx="28" cy="30" rx="16" ry="10" fill="#0A1628" />
            <Ellipse cx="28" cy="30" rx="24" ry="18" stroke={d} strokeWidth="1" fill="none" />
            <Ellipse cx="28" cy="30" rx="20" ry="14" stroke={l} strokeWidth="0.7" fill="none" opacity="0.5" />
            <Ellipse cx="28" cy="30" rx="16" ry="10" stroke={l} strokeWidth="0.7" fill="none" opacity="0.5" />
            <Line x1="4" y1="30" x2="52" y2="30" stroke={l} strokeWidth="1" opacity="0.35" />
          </G>
        );

      // ── Elite Gym: barbell with weight plates ─────────────────────────────────
      case "env_gym":
        return (
          <G>
            <Rect x="4" y="26" width="48" height="4" rx="2" fill={color} />
            <Rect x="4" y="20" width="8" height="16" rx="3" fill={color} />
            <Rect x="44" y="20" width="8" height="16" rx="3" fill={color} />
            <Rect x="6" y="16" width="6" height="24" rx="2" fill={d} opacity="0.6" />
            <Rect x="44" y="16" width="6" height="24" rx="2" fill={d} opacity="0.6" />
            <Rect x="14" y="22" width="4" height="12" rx="2" fill={l} opacity="0.5" />
            <Rect x="38" y="22" width="4" height="12" rx="2" fill={l} opacity="0.5" />
            <Rect x="22" y="24" width="12" height="8" rx="2" fill={l} opacity="0.2" />
          </G>
        );

      // ── Champion Arena: basketball ─────────────────────────────────────────────
      case "env_arena":
        return (
          <G>
            <Circle cx="28" cy="28" r="22" fill={color} />
            <Path d="M 6 28 Q 28 6 50 28" stroke={d} strokeWidth="2" fill="none" />
            <Path d="M 6 28 Q 28 50 50 28" stroke={d} strokeWidth="2" fill="none" />
            <Line x1="28" y1="6" x2="28" y2="50" stroke={d} strokeWidth="2" />
            <Path d="M 6 28 Q 16 18 22 28 Q 16 38 6 28 Z" stroke={d} strokeWidth="1.5" fill="none" />
            <Path d="M 50 28 Q 40 18 34 28 Q 40 38 50 28 Z" stroke={d} strokeWidth="1.5" fill="none" />
            <Circle cx="28" cy="28" r="22" stroke={d} strokeWidth="2" fill="none" />
          </G>
        );

      // ── Ice Rink: ice skate boot with blade ───────────────────────────────────
      case "env_ice":
        return (
          <G>
            <Path d="M 12 12 Q 12 8 16 8 L 30 8 Q 36 8 36 14 L 36 36 Q 36 42 30 44 L 12 44 Q 8 44 8 40 L 8 18 Q 8 12 12 12 Z" fill={color} />
            <Path d="M 12 8 L 30 8 Q 34 8 36 12 L 36 16 L 12 16 Q 8 16 8 12 Q 8 8 12 8 Z" fill={l} opacity="0.3" />
            <Line x1="14" y1="28" x2="32" y2="28" stroke={d} strokeWidth="1" opacity="0.3" />
            <Line x1="14" y1="34" x2="30" y2="34" stroke={d} strokeWidth="1" opacity="0.3" />
            <Path d="M 8 44 L 48 44 Q 50 44 50 46 L 50 46 Q 50 48 48 48 L 8 48 Q 6 48 6 46 Q 6 44 8 44 Z" fill={d} />
            <Path d="M 10 44 L 36 44" stroke={l} strokeWidth="1.5" opacity="0.3" />
          </G>
        );

      default:
        return <Circle cx="28" cy="28" r="18" fill={color} />;
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 56 56">
      {icon}
    </Svg>
  );
}

import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View, ViewStyle } from "react-native";

import { Avatar, AvatarState } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface AvatarDisplayProps {
  avatar: Avatar;
  size?: "small" | "medium" | "large";
  style?: ViewStyle;
  animated?: boolean;
}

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
  "#D4AF37", "#EC4899",
];

export function getAvatarStateColor(state: AvatarState, primary: string, gold: string) {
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

function getBuildProps(build: string, gender: string) {
  const isFeminine = gender === "feminine";
  switch (build) {
    case "lean":
      return {
        shoulderW: isFeminine ? 0.48 : 0.52,
        torsoW: isFeminine ? 0.38 : 0.40,
        hipW: isFeminine ? 0.44 : 0.38,
        torsoH: 0.28,
        legW: 0.14,
      };
    case "athletic":
      return {
        shoulderW: isFeminine ? 0.54 : 0.60,
        torsoW: isFeminine ? 0.42 : 0.48,
        hipW: isFeminine ? 0.50 : 0.44,
        torsoH: 0.29,
        legW: 0.16,
      };
    case "stocky":
      return {
        shoulderW: isFeminine ? 0.60 : 0.68,
        torsoW: isFeminine ? 0.50 : 0.58,
        hipW: isFeminine ? 0.56 : 0.52,
        torsoH: 0.30,
        legW: 0.19,
      };
    case "broad":
      return {
        shoulderW: isFeminine ? 0.66 : 0.76,
        torsoW: isFeminine ? 0.56 : 0.66,
        hipW: isFeminine ? 0.60 : 0.56,
        torsoH: 0.31,
        legW: 0.22,
      };
    default:
      return {
        shoulderW: 0.60,
        torsoW: 0.48,
        hipW: 0.44,
        torsoH: 0.29,
        legW: 0.16,
      };
  }
}

function getHairStyle(style: number, headW: number, headH: number, hairColor: string) {
  // Returns style props for hair on top of head
  const styles = [
    // 0 - buzz cut (very short, hugs head)
    { height: headH * 0.18, borderTopLeftRadius: headW * 0.5, borderTopRightRadius: headW * 0.5, marginBottom: -4 },
    // 1 - short crop
    { height: headH * 0.28, borderTopLeftRadius: headW * 0.5, borderTopRightRadius: headW * 0.5, marginBottom: -6 },
    // 2 - medium
    { height: headH * 0.38, borderTopLeftRadius: headW * 0.5, borderTopRightRadius: headW * 0.5, marginBottom: -8 },
    // 3 - long (extends below head)
    { height: headH * 0.55, borderTopLeftRadius: headW * 0.5, borderTopRightRadius: headW * 0.5, marginBottom: -12 },
    // 4 - curly (wider)
    { height: headH * 0.42, borderTopLeftRadius: headW * 0.55, borderTopRightRadius: headW * 0.55, marginBottom: -8 },
    // 5 - braids
    { height: headH * 0.65, borderTopLeftRadius: headW * 0.45, borderTopRightRadius: headW * 0.45, marginBottom: -14 },
    // 6 - mohawk (narrower)
    { height: headH * 0.50, borderTopLeftRadius: headW * 0.3, borderTopRightRadius: headW * 0.3, marginBottom: -10 },
    // 7 - shaved (minimal)
    { height: headH * 0.08, borderTopLeftRadius: headW * 0.5, borderTopRightRadius: headW * 0.5, marginBottom: -2 },
  ];
  return styles[style] ?? styles[1];
}

interface HumanAvatarProps {
  avatar: Avatar;
  size: number;
  bounceAnim: Animated.Value;
  glowAnim: Animated.Value;
}

function HumanAvatar({ avatar, size, bounceAnim, glowAnim }: HumanAvatarProps) {
  const colors = useColors();

  const bp = getBuildProps(avatar.build, avatar.gender);

  const headW = size * 0.24;
  const headH = size * 0.24;
  const neckW = headW * 0.34;
  const neckH = headH * 0.14;
  const shoulderW = size * bp.shoulderW;
  const torsoW = size * bp.torsoW;
  const torsoH = size * bp.torsoH;
  const hipW = size * bp.hipW;
  const hipH = size * 0.08;
  const legW = size * bp.legW;
  const legH = size * 0.28;
  const footW = legW * 1.5;
  const footH = size * 0.05;

  const glowColor = getAvatarStateColor(avatar.state, colors.orange, colors.gold);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 0.5],
  });

  const translateY = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  const hairStyleProps = getHairStyle(avatar.hairStyle, headW, headH, avatar.hairColor);

  // Skin tone for arms
  const skinTone = avatar.skinTone;

  // Gear/uniform color
  const gear = avatar.gearColor;
  const gearDark = gear + "CC";

  // Eye size based on face
  const eyeW = headW * 0.14;
  const eyeH = headH * 0.10;

  // Nose - subtle
  const noseW = headW * 0.08;
  const noseH = headH * 0.06;

  // Mouth
  const mouthW = headW * 0.22;
  const mouthH = headH * 0.04;

  const isFeminine = avatar.gender === "feminine";

  return (
    <Animated.View style={[styles.avatarRoot, { transform: [{ translateY }] }]}>
      {/* Glow aura */}
      {avatar.state === "peak" && (
        <Animated.View
          style={[
            styles.glow,
            {
              width: size * 0.85,
              height: size * 0.85,
              borderRadius: size * 0.425,
              backgroundColor: glowColor,
              opacity: glowOpacity,
            },
          ]}
        />
      )}

      {/* Hair (behind head) */}
      <View
        style={{
          width: headW * (avatar.hairStyle === 6 ? 0.5 : 1.0),
          backgroundColor: avatar.hairColor,
          alignSelf: "center",
          zIndex: 1,
          ...hairStyleProps,
        }}
      />

      {/* Head */}
      <View
        style={[
          styles.head,
          {
            width: headW,
            height: headH,
            borderRadius: headW * (isFeminine ? 0.48 : 0.42),
            backgroundColor: skinTone,
            // Slightly more oval for feminine
            scaleX: isFeminine ? 0.95 : 1,
            zIndex: 2,
          },
        ]}
      >
        {/* Forehead blush / highlight */}
        <View style={{
          position: "absolute",
          top: headH * 0.08,
          left: headW * 0.2,
          right: headW * 0.2,
          height: headH * 0.12,
          backgroundColor: "rgba(255,255,255,0.12)",
          borderRadius: headW * 0.3,
        }} />

        {/* Eyes */}
        <View style={[styles.eyesRow, { marginTop: headH * 0.34 }]}>
          {/* Left eye */}
          <View style={{
            width: eyeW * 1.6,
            height: eyeH * 1.5,
            borderRadius: eyeW * 0.8,
            backgroundColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <View style={{
              width: eyeW,
              height: eyeH,
              borderRadius: eyeW * 0.5,
              backgroundColor: avatar.eyeColor,
            }}>
              <View style={{
                width: eyeW * 0.45,
                height: eyeH * 0.45,
                borderRadius: eyeW * 0.3,
                backgroundColor: "#000",
                position: "absolute",
                top: eyeH * 0.1,
                left: eyeW * 0.1,
              }} />
              <View style={{
                width: eyeW * 0.25,
                height: eyeH * 0.25,
                borderRadius: eyeW * 0.2,
                backgroundColor: "rgba(255,255,255,0.6)",
                position: "absolute",
                top: eyeH * 0.05,
                right: eyeW * 0.05,
              }} />
            </View>
          </View>

          {/* Right eye */}
          <View style={{
            width: eyeW * 1.6,
            height: eyeH * 1.5,
            borderRadius: eyeW * 0.8,
            backgroundColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <View style={{
              width: eyeW,
              height: eyeH,
              borderRadius: eyeW * 0.5,
              backgroundColor: avatar.eyeColor,
            }}>
              <View style={{
                width: eyeW * 0.45,
                height: eyeH * 0.45,
                borderRadius: eyeW * 0.3,
                backgroundColor: "#000",
                position: "absolute",
                top: eyeH * 0.1,
                left: eyeW * 0.1,
              }} />
              <View style={{
                width: eyeW * 0.25,
                height: eyeH * 0.25,
                borderRadius: eyeW * 0.2,
                backgroundColor: "rgba(255,255,255,0.6)",
                position: "absolute",
                top: eyeH * 0.05,
                right: eyeW * 0.05,
              }} />
            </View>
          </View>
        </View>

        {/* Eyebrows */}
        <View style={[styles.eyesRow, { position: "absolute", top: headH * 0.27, gap: eyeW * 2.2 }]}>
          <View style={{
            width: eyeW * 1.4,
            height: headH * 0.04,
            backgroundColor: avatar.hairColor,
            borderRadius: headH * 0.02,
            transform: [{ rotate: avatar.gender === "feminine" ? "-4deg" : "-6deg" }],
          }} />
          <View style={{
            width: eyeW * 1.4,
            height: headH * 0.04,
            backgroundColor: avatar.hairColor,
            borderRadius: headH * 0.02,
            transform: [{ rotate: avatar.gender === "feminine" ? "4deg" : "6deg" }],
          }} />
        </View>

        {/* Nose */}
        <View style={{
          position: "absolute",
          bottom: headH * 0.32,
          alignSelf: "center",
          width: noseW,
          height: noseH,
          borderRadius: noseW * 0.5,
          backgroundColor: skinTone,
          borderBottomWidth: 1.5,
          borderColor: "rgba(0,0,0,0.12)",
        }} />

        {/* Mouth */}
        <View style={{
          position: "absolute",
          bottom: headH * 0.18,
          alignSelf: "center",
          width: mouthW,
          height: mouthH,
          borderRadius: mouthH,
          backgroundColor: "rgba(0,0,0,0.18)",
        }} />

        {/* Cheek flush for feminine */}
        {isFeminine && (
          <>
            <View style={{
              position: "absolute",
              bottom: headH * 0.28,
              left: headW * 0.08,
              width: headW * 0.22,
              height: headH * 0.12,
              borderRadius: headW * 0.12,
              backgroundColor: "rgba(255,150,150,0.18)",
            }} />
            <View style={{
              position: "absolute",
              bottom: headH * 0.28,
              right: headW * 0.08,
              width: headW * 0.22,
              height: headH * 0.12,
              borderRadius: headW * 0.12,
              backgroundColor: "rgba(255,150,150,0.18)",
            }} />
          </>
        )}
      </View>

      {/* Neck */}
      <View style={{
        width: neckW,
        height: neckH,
        backgroundColor: skinTone,
        alignSelf: "center",
        zIndex: 2,
        marginTop: -2,
        borderBottomLeftRadius: neckW * 0.3,
        borderBottomRightRadius: neckW * 0.3,
      }} />

      {/* Torso + Arms (torso is center, arms are absolute) */}
      <View style={{ width: shoulderW, alignItems: "center", zIndex: 2, marginTop: -2 }}>
        {/* Left arm - absolute on left */}
        <View style={[styles.armColumn, {
          position: "absolute",
          left: 0,
          top: torsoH * 0.05,
          zIndex: 1,
        }]}>
          <View style={{
            width: legW * 0.95,
            height: torsoH * 0.58,
            backgroundColor: gear,
            borderRadius: legW * 0.48,
          }} />
          <View style={{
            width: legW * 0.78,
            height: torsoH * 0.50,
            backgroundColor: skinTone,
            borderRadius: legW * 0.39,
            marginTop: -3,
            alignSelf: "center",
          }} />
        </View>

        {/* Torso */}
        <View style={{
          width: torsoW,
          height: torsoH,
          backgroundColor: gear,
          borderTopLeftRadius: torsoW * 0.16,
          borderTopRightRadius: torsoW * 0.16,
          borderBottomLeftRadius: torsoW * 0.10,
          borderBottomRightRadius: torsoW * 0.10,
          alignItems: "center",
          overflow: "hidden",
          zIndex: 3,
        }}>
          <View style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "40%",
            right: "40%",
            backgroundColor: "rgba(255,255,255,0.13)",
          }} />
          <View style={{
            width: torsoW * 0.35,
            height: torsoH * 0.20,
            backgroundColor: "rgba(255,255,255,0.11)",
            borderBottomLeftRadius: torsoW * 0.18,
            borderBottomRightRadius: torsoW * 0.18,
          }} />
          <View style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: torsoH * 0.25,
            backgroundColor: "rgba(0,0,0,0.12)",
          }} />
        </View>

        {/* Right arm - absolute on right */}
        <View style={[styles.armColumn, {
          position: "absolute",
          right: 0,
          top: torsoH * 0.05,
          zIndex: 1,
        }]}>
          <View style={{
            width: legW * 0.95,
            height: torsoH * 0.58,
            backgroundColor: gear,
            borderRadius: legW * 0.48,
          }} />
          <View style={{
            width: legW * 0.78,
            height: torsoH * 0.50,
            backgroundColor: skinTone,
            borderRadius: legW * 0.39,
            marginTop: -3,
            alignSelf: "center",
          }} />
        </View>
      </View>

      {/* Hips / shorts waistband */}
      <View style={{
        width: hipW,
        height: hipH,
        backgroundColor: gearDark,
        borderRadius: hipH * 0.28,
        alignSelf: "center",
        marginTop: -4,
        zIndex: 2,
      }} />

      {/* Legs */}
      <View style={[styles.legsRow, { width: hipW * 0.76, gap: size * 0.04 }]}>
        {/* Left leg */}
        <View style={styles.legColumn}>
          <View style={{
            width: legW,
            height: legH,
            backgroundColor: gearDark,
            borderRadius: legW * 0.5,
          }} />
          {/* Shoe */}
          <View style={{
            width: footW,
            height: footH,
            backgroundColor: "#151515",
            borderRadius: footH * 0.45,
            marginTop: -2,
            marginLeft: footW * 0.06,
          }} />
        </View>

        {/* Right leg */}
        <View style={styles.legColumn}>
          <View style={{
            width: legW,
            height: legH,
            backgroundColor: gearDark,
            borderRadius: legW * 0.5,
          }} />
          <View style={{
            width: footW,
            height: footH,
            backgroundColor: "#151515",
            borderRadius: footH * 0.45,
            marginTop: -2,
            marginRight: footW * 0.06,
          }} />
        </View>
      </View>
    </Animated.View>
  );
}

export function AvatarDisplay({
  avatar,
  size = "medium",
  style,
  animated = true,
}: AvatarDisplayProps) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const sizeMap = { small: 80, medium: 180, large: 260 };
  const px = sizeMap[size];

  useEffect(() => {
    if (!animated) return;

    const bounceDuration =
      avatar.state === "peak" ? 500 :
      avatar.state === "training" ? 700 :
      1100;

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: bounceDuration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: bounceDuration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    bounce.start();

    let glow: Animated.CompositeAnimation | null = null;
    if (avatar.state === "peak") {
      glow = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      );
      glow.start();
    }

    return () => {
      bounce.stop();
      glow?.stop();
    };
  }, [avatar.state, animated]);

  return (
    <View style={[{ width: px, height: px, alignItems: "center", justifyContent: "center", overflow: "visible" }, style]}>
      <HumanAvatar avatar={avatar} size={px} bounceAnim={bounceAnim} glowAnim={glowAnim} />
    </View>
  );
}

const styles = StyleSheet.create({
  avatarRoot: {
    alignItems: "center",
    position: "relative",
  },
  head: {
    alignItems: "center",
    overflow: "hidden",
  },
  eyesRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  shoulderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  armColumn: {
    alignItems: "center",
  },
  legsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignSelf: "center",
    gap: 4,
  },
  legColumn: {
    alignItems: "center",
  },
  glow: {
    position: "absolute",
    top: "10%",
    alignSelf: "center",
    zIndex: 0,
  },
});

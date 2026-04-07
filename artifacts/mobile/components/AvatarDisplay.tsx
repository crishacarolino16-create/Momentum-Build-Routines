import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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

const SKIN_TONES = [
  "#FDDBB4", "#F5CBA7", "#E8A87C", "#C68642", "#A0522D", "#7B3F00",
  "#4A2C12", "#3D1C02",
];

const EYE_COLORS = [
  "#4A7AB5", "#2E6B2E", "#8B6914", "#5C4033", "#1A1A2E", "#6B8E9F",
];

const HAIR_COLORS = [
  "#2C1810", "#3D2B1F", "#7B4F2E", "#C19A6B", "#D4AF37", "#8B8B8B",
  "#1A1A1A", "#FF6B00", "#FF1493",
];

const GEAR_COLORS = [
  "#FF6B00", "#1A2340", "#22C55E", "#EF4444", "#8B5CF6", "#3B82F6",
  "#000000", "#FFFFFF",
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

function AvatarBody({
  avatar,
  size,
  bounceAnim,
  glowAnim,
}: {
  avatar: Avatar;
  size: number;
  bounceAnim: Animated.Value;
  glowAnim: Animated.Value;
}) {
  const colors = useColors();
  const glowColor = getAvatarStateColor(avatar.state, colors.orange, colors.gold);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const translateY = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  const bodyWidth = size * 0.55;
  const headSize = size * 0.28;
  const legHeight = size * 0.28;

  return (
    <Animated.View style={[styles.avatarWrapper, { transform: [{ translateY }] }]}>
      {avatar.state === "peak" && (
        <Animated.View
          style={[
            styles.glow,
            {
              width: size * 0.9,
              height: size * 0.9,
              borderRadius: size * 0.45,
              backgroundColor: glowColor,
              opacity: glowOpacity,
              top: size * 0.05,
              left: size * 0.05,
            },
          ]}
        />
      )}

      <View style={styles.avatarBody}>
        <View
          style={[
            styles.head,
            {
              width: headSize,
              height: headSize,
              borderRadius: headSize / 2,
              backgroundColor: avatar.skinTone,
              borderWidth: 2,
              borderColor: avatar.skinTone,
            },
          ]}
        >
          <View style={styles.eyes}>
            <View style={[styles.eye, { backgroundColor: avatar.eyeColor, width: headSize * 0.18, height: headSize * 0.18, borderRadius: headSize * 0.09 }]} />
            <View style={[styles.eye, { backgroundColor: avatar.eyeColor, width: headSize * 0.18, height: headSize * 0.18, borderRadius: headSize * 0.09 }]} />
          </View>
          <View
            style={[
              styles.hair,
              {
                backgroundColor: avatar.hairColor,
                height: headSize * 0.35,
                borderRadius: headSize / 2,
                top: 0,
                left: 0,
                right: 0,
              },
            ]}
          />
        </View>

        <View
          style={[
            styles.torso,
            {
              width: bodyWidth,
              height: size * 0.3,
              borderRadius: 8,
              backgroundColor: avatar.gearColor,
            },
          ]}
        >
          <View style={[styles.accentStripe, { backgroundColor: "rgba(255,255,255,0.2)" }]} />
        </View>

        <View style={styles.legs}>
          <View
            style={[
              styles.leg,
              {
                width: bodyWidth * 0.35,
                height: legHeight,
                borderRadius: 6,
                backgroundColor: avatar.gearColor === "#1A2340" ? "#253255" : colors.navyMid,
              },
            ]}
          />
          <View style={{ width: bodyWidth * 0.08 }} />
          <View
            style={[
              styles.leg,
              {
                width: bodyWidth * 0.35,
                height: legHeight,
                borderRadius: 6,
                backgroundColor: avatar.gearColor === "#1A2340" ? "#253255" : colors.navyMid,
              },
            ]}
          />
        </View>

        <View style={styles.shoes}>
          <View style={[styles.shoe, { width: bodyWidth * 0.38, height: 12, borderRadius: 6, backgroundColor: "#222" }]} />
          <View style={{ width: bodyWidth * 0.02 }} />
          <View style={[styles.shoe, { width: bodyWidth * 0.38, height: 12, borderRadius: 6, backgroundColor: "#222" }]} />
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

  const sizeMap = { small: 80, medium: 160, large: 240 };
  const px = sizeMap[size];

  useEffect(() => {
    if (!animated) return;

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: avatar.state === "peak" ? 600 : avatar.state === "training" ? 800 : 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: avatar.state === "peak" ? 600 : avatar.state === "training" ? 800 : 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    bounce.start();
    if (avatar.state === "peak") glow.start();

    return () => {
      bounce.stop();
      glow.stop();
    };
  }, [avatar.state, animated]);

  return (
    <View style={[{ width: px, height: px, alignItems: "center", justifyContent: "center" }, style]}>
      <AvatarBody avatar={avatar} size={px} bounceAnim={bounceAnim} glowAnim={glowAnim} />
    </View>
  );
}

export const SKIN_TONES_LIST = SKIN_TONES;
export const EYE_COLORS_LIST = EYE_COLORS;
export const HAIR_COLORS_LIST = HAIR_COLORS;
export const GEAR_COLORS_LIST = GEAR_COLORS;

const styles = StyleSheet.create({
  avatarWrapper: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  avatarBody: {
    alignItems: "center",
    gap: 2,
  },
  head: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  eyes: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
    zIndex: 2,
  },
  eye: {},
  hair: {
    position: "absolute",
  },
  torso: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  accentStripe: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: "35%",
    right: "35%",
  },
  legs: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  leg: {},
  shoes: {
    flexDirection: "row",
    marginTop: 2,
  },
  shoe: {},
  glow: {
    position: "absolute",
    zIndex: -1,
  },
});

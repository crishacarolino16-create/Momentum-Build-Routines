import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface MomentumScoreProps {
  score: number;
  size?: "small" | "large";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Peak Form";
  if (score >= 70) return "In the Zone";
  if (score >= 50) return "Building Momentum";
  if (score >= 30) return "Getting Going";
  if (score >= 10) return "Warming Up";
  return "Let's Get Back";
}

function getScoreColor(score: number, primary: string, gold: string, success: string): string {
  if (score >= 90) return gold;
  if (score >= 70) return primary;
  if (score >= 50) return success;
  if (score >= 30) return "#F59E0B";
  return "#9CA3AF";
}

export function MomentumScore({ score, size = "large" }: MomentumScoreProps) {
  const colors = useColors();
  const animatedScore = useRef(new Animated.Value(0)).current;
  const displayScore = useRef(0);

  useEffect(() => {
    Animated.timing(animatedScore, {
      toValue: score,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const scoreColor = getScoreColor(score, colors.orange, colors.gold, colors.success);
  const label = getScoreLabel(score);

  if (size === "small") {
    return (
      <View style={styles.smallContainer}>
        <Text style={[styles.smallScore, { color: scoreColor }]}>{score}</Text>
        <Text style={[styles.smallLabel, { color: colors.mutedForeground }]}>{label}</Text>
      </View>
    );
  }

  const circumference = 2 * Math.PI * 54;
  const strokeDash = circumference - (score / 100) * circumference;

  return (
    <View style={styles.container}>
      <View style={styles.scoreRing}>
        <View style={[styles.ringBg, { borderColor: colors.border }]}>
          <View
            style={[
              styles.ringFill,
              {
                borderColor: scoreColor,
                borderTopColor: "transparent",
                borderRightColor: score > 25 ? scoreColor : "transparent",
                borderBottomColor: score > 50 ? scoreColor : "transparent",
                borderLeftColor: score > 75 ? scoreColor : "transparent",
              },
            ]}
          />
        </View>
        <View style={styles.scoreCenter}>
          <Text style={[styles.scoreNumber, { color: scoreColor }]}>{score}</Text>
          <Text style={[styles.scoreOf, { color: colors.mutedForeground }]}>/100</Text>
        </View>
      </View>
      <Text style={[styles.scoreLabel, { color: colors.foreground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
  },
  scoreRing: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  ringBg: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
  },
  ringFill: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
    transform: [{ rotateZ: "-45deg" }],
  },
  scoreCenter: {
    alignItems: "center",
  },
  scoreNumber: {
    fontSize: 36,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    lineHeight: 40,
  },
  scoreOf: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  smallContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  smallScore: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  smallLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});

import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useColors } from "@/hooks/useColors";

interface MomentumScoreProps {
  score: number;
  size?: "small" | "large";
}

const RING_R = 44;
const RING_CX = 60;
const RING_CY = 60;
const CIRCUM = 2 * Math.PI * RING_R;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Peak Form";
  if (score >= 70) return "In the Zone";
  if (score >= 50) return "Building";
  if (score >= 30) return "Getting Going";
  if (score >= 10) return "Warming Up";
  return "Rest Day";
}

function getScoreColor(score: number, orange: string, gold: string, success: string): string {
  if (score >= 90) return gold;
  if (score >= 70) return orange;
  if (score >= 50) return success;
  if (score >= 30) return "#F59E0B";
  return "#6B7280";
}

export function MomentumScore({ score, size = "large" }: MomentumScoreProps) {
  const colors = useColors();
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const start = displayScore;
    const end = score;
    const duration = 900;
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      setDisplayScore(Math.round(start + (end - start) * easeOutCubic(t)));
      if (t >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  const scoreColor = getScoreColor(score, colors.orange, colors.gold, colors.success);
  const label = getScoreLabel(score);
  const dashLen = Math.max(0, (displayScore / 100) * CIRCUM);

  if (size === "small") {
    return (
      <View style={styles.smallContainer}>
        <Text style={[styles.smallScore, { color: scoreColor, fontFamily: "Inter_700Bold" }]}>
          {score}
        </Text>
        <Text style={[styles.smallLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {label}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.ringWrapper}>
        <Svg width={120} height={120}>
          <Circle
            cx={RING_CX}
            cy={RING_CY}
            r={RING_R}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={10}
          />
          <Circle
            cx={RING_CX}
            cy={RING_CY}
            r={RING_R}
            fill="none"
            stroke={scoreColor}
            strokeWidth={10}
            strokeDasharray={`${dashLen} ${CIRCUM}`}
            strokeLinecap="round"
            transform={`rotate(-90, ${RING_CX}, ${RING_CY})`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={[styles.scoreNumber, { color: scoreColor, fontFamily: "Inter_700Bold" }]}>
            {displayScore}
          </Text>
          <Text style={[styles.scoreOf, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
            /100
          </Text>
        </View>
      </View>
      <Text style={[styles.scoreLabel, { color: "rgba(255,255,255,0.75)", fontFamily: "Inter_600SemiBold" }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: 6 },
  ringWrapper: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  ringCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreNumber: { fontSize: 32, lineHeight: 36 },
  scoreOf: { fontSize: 11 },
  scoreLabel: { fontSize: 12 },
  smallContainer: { flexDirection: "row", alignItems: "center", gap: 4 },
  smallScore: { fontSize: 18 },
  smallLabel: { fontSize: 11 },
});

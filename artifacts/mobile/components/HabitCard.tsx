import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { Habit } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const HABIT_ICONS: Record<string, { lib: string; name: string }> = {
  run: { lib: "ionicons", name: "footsteps" },
  lift: { lib: "mci", name: "weight-lifter" },
  stretch: { lib: "ionicons", name: "body" },
  water: { lib: "ionicons", name: "water" },
  sleep: { lib: "ionicons", name: "moon" },
  meditate: { lib: "mci", name: "meditation" },
  nutrition: { lib: "ionicons", name: "nutrition" },
  cardio: { lib: "ionicons", name: "heart" },
  journal: { lib: "ionicons", name: "journal" },
  mobility: { lib: "mci", name: "yoga" },
};

function HabitIcon({ icon, color, size = 22 }: { icon: string; color: string; size?: number }) {
  const entry = HABIT_ICONS[icon];
  if (entry?.lib === "mci") {
    return <MaterialCommunityIcons name={entry.name as any} size={size} color={color} />;
  }
  const ionName = entry?.name ?? "checkmark-circle";
  return <Ionicons name={ionName as any} size={size} color={color} />;
}

interface HabitCardProps {
  habit: Habit;
  onComplete: (id: string) => void;
  onPress?: (habit: Habit) => void;
}

export function HabitCard({ habit, onComplete, onPress }: HabitCardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkScale = useRef(new Animated.Value(habit.completedToday ? 1 : 0)).current;

  const handleComplete = () => {
    if (habit.completedToday) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();

    Animated.spring(checkScale, {
      toValue: 1,
      tension: 200,
      friction: 8,
      useNativeDriver: true,
    }).start();

    onComplete(habit.id);
  };

  const streakColor =
    habit.streak >= 7 ? colors.gold :
    habit.streak >= 3 ? colors.orange :
    colors.mutedForeground;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={() => onPress?.(habit)}
        style={[
          styles.card,
          {
            backgroundColor: habit.completedToday ? colors.primary + "18" : colors.card,
            borderColor: habit.completedToday ? colors.primary + "40" : colors.border,
            borderWidth: 1,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + "20", borderRadius: colors.radius - 2 }]}>
          <HabitIcon icon={habit.icon} color={habit.completedToday ? colors.primary : colors.mutedForeground} />
        </View>

        <View style={styles.content}>
          <Text style={[styles.name, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            {habit.name}
          </Text>
          <View style={styles.meta}>
            {habit.streak > 0 && (
              <View style={styles.streak}>
                <Ionicons name="flame" size={12} color={streakColor} />
                <Text style={[styles.streakText, { color: streakColor, fontFamily: "Inter_500Medium" }]}>
                  {habit.streak} day streak
                </Text>
              </View>
            )}
            {habit.streak === 0 && (
              <Text style={[styles.streakText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Start your streak today
              </Text>
            )}
          </View>
        </View>

        <Pressable onPress={handleComplete} style={styles.checkButton} hitSlop={8}>
          <Animated.View
            style={[
              styles.checkCircle,
              {
                backgroundColor: habit.completedToday ? colors.primary : "transparent",
                borderColor: habit.completedToday ? colors.primary : colors.border,
                transform: [{ scale: habit.completedToday ? 1 : 1 }],
              },
            ]}
          >
            {habit.completedToday && (
              <Ionicons name="checkmark" size={16} color="#fff" />
            )}
          </Animated.View>
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  streak: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  streakText: {
    fontSize: 12,
  },
  checkButton: {
    padding: 4,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

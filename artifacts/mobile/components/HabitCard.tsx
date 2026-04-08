import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { Habit } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const HABIT_ICONS: Record<string, { lib: string; name: string }> = {
  run:       { lib: "ionicons", name: "footsteps"   },
  lift:      { lib: "mci",      name: "weight-lifter" },
  stretch:   { lib: "ionicons", name: "body"         },
  water:     { lib: "ionicons", name: "water"        },
  sleep:     { lib: "ionicons", name: "moon"         },
  meditate:  { lib: "mci",      name: "meditation"   },
  nutrition: { lib: "ionicons", name: "nutrition"    },
  cardio:    { lib: "ionicons", name: "heart"        },
  journal:   { lib: "ionicons", name: "journal"      },
  mobility:  { lib: "mci",      name: "yoga"         },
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
  onUncomplete?: (id: string) => void;
  onLongPress?: (habit: Habit) => void;
}

export function HabitCard({ habit, onComplete, onUncomplete, onLongPress }: HabitCardProps) {
  const colors = useColors();
  const scaleAnim  = useRef(new Animated.Value(1)).current;

  const handleToggle = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 120, useNativeDriver: true }),
    ]).start();

    if (habit.completedToday) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onUncomplete?.(habit.id);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onComplete(habit.id);
    }
  };

  const streakColor =
    habit.streak >= 30 ? "#FF6B00" :
    habit.streak >= 7  ? colors.gold :
    habit.streak >= 3  ? colors.orange :
    colors.mutedForeground;

  // Completion rate (last 7 days)
  const last7 = (() => {
    const today = new Date();
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      if (habit.completedDates.includes(d.toDateString())) count++;
    }
    return count;
  })();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onLongPress={() => onLongPress?.(habit)}
        style={[
          styles.card,
          {
            backgroundColor: habit.completedToday ? colors.primary + "18" : "transparent",
          },
        ]}
      >
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: habit.completedToday
                ? colors.primary + "30"
                : colors.primary + "14",
              borderRadius: colors.radius - 2,
            },
          ]}
        >
          <HabitIcon
            icon={habit.icon}
            color={habit.completedToday ? colors.primary : colors.mutedForeground}
          />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text
            style={[
              styles.name,
              {
                color: habit.completedToday ? colors.foreground : colors.foreground,
                fontFamily: "Inter_600SemiBold",
                textDecorationLine: habit.completedToday ? "line-through" : "none",
                opacity: habit.completedToday ? 0.65 : 1,
              },
            ]}
          >
            {habit.name}
          </Text>

          <View style={styles.meta}>
            {habit.streak > 0 && (
              <View style={styles.streak}>
                <Ionicons name="flame" size={11} color={streakColor} />
                <Text style={[styles.metaText, { color: streakColor, fontFamily: "Inter_500Medium" }]}>
                  {habit.streak}d streak
                </Text>
              </View>
            )}
            {/* 7-day dots */}
            <View style={styles.weekDots}>
              {Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - (6 - i));
                const done = habit.completedDates.includes(d.toDateString());
                const isToday = i === 6;
                return (
                  <View
                    key={i}
                    style={[
                      styles.dot,
                      {
                        backgroundColor: done
                          ? (isToday ? colors.orange : colors.success)
                          : "rgba(255,255,255,0.12)",
                        borderWidth: isToday ? 1.5 : 0,
                        borderColor: isToday ? colors.orange : "transparent",
                      },
                    ]}
                  />
                );
              })}
            </View>
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {last7}/7
            </Text>
          </View>
        </View>

        {/* Check button */}
        <Pressable onPress={handleToggle} style={styles.checkButton} hitSlop={10}>
          <View
            style={[
              styles.checkCircle,
              {
                backgroundColor: habit.completedToday ? colors.primary : "transparent",
                borderColor: habit.completedToday ? colors.primary : colors.border,
              },
            ]}
          >
            {habit.completedToday ? (
              <Ionicons name="checkmark" size={16} color="#fff" />
            ) : (
              <View style={styles.emptyCheck} />
            )}
          </View>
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
    gap: 5,
  },
  name: {
    fontSize: 15,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  streak: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  metaText: { fontSize: 11 },
  weekDots: {
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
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
  emptyCheck: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});

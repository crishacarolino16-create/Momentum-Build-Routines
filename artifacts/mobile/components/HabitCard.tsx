import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Habit } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const HABIT_ICONS: Record<string, { lib: string; name: string }> = {
  run:       { lib: "ionicons", name: "footsteps"     },
  lift:      { lib: "mci",      name: "weight-lifter" },
  stretch:   { lib: "ionicons", name: "body"          },
  water:     { lib: "ionicons", name: "water"         },
  sleep:     { lib: "ionicons", name: "moon"          },
  meditate:  { lib: "mci",      name: "meditation"    },
  nutrition: { lib: "ionicons", name: "nutrition"     },
  cardio:    { lib: "ionicons", name: "heart"         },
  journal:   { lib: "ionicons", name: "journal"       },
  mobility:  { lib: "mci",      name: "yoga"          },
};

const DAY_ABBR = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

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
  onDelete?: (habit: Habit) => void;
  showDelete?: boolean;
}

export function HabitCard({ habit, onComplete, onUncomplete, onDelete, showDelete = false }: HabitCardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleToggle = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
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
    habit.streak >= 30 ? colors.orange :
    habit.streak >= 7  ? colors.gold   :
    habit.streak >= 3  ? colors.orange :
    colors.mutedForeground;

  const last7Count = (() => {
    const today = new Date();
    let c = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      if (habit.completedDates.includes(d.toDateString())) c++;
    }
    return c;
  })();

  const hasCustomDays = habit.scheduledDays && habit.scheduledDays.length > 0 && habit.scheduledDays.length < 7;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <View
        style={[
          styles.card,
          { backgroundColor: habit.completedToday ? colors.primary + "14" : "transparent" },
        ]}
      >
        {/* Icon */}
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: habit.completedToday ? colors.primary + "28" : colors.primary + "12",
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
                color: colors.foreground,
                fontFamily: "Inter_600SemiBold",
                textDecorationLine: habit.completedToday ? "line-through" : "none",
                opacity: habit.completedToday ? 0.55 : 1,
              },
            ]}
            numberOfLines={1}
          >
            {habit.name}
          </Text>

          <View style={styles.metaRow}>
            {habit.streak > 0 && (
              <View style={styles.streakBadge}>
                <Ionicons name="flame" size={11} color={streakColor} />
                <Text style={[styles.metaText, { color: streakColor, fontFamily: "Inter_500Medium" }]}>
                  {habit.streak}d
                </Text>
              </View>
            )}

            {/* 7-day history dots */}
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
                          : colors.muted,
                        borderWidth: isToday ? 1.5 : 0,
                        borderColor: isToday ? colors.orange : "transparent",
                      },
                    ]}
                  />
                );
              })}
            </View>

            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {last7Count}/7
            </Text>
          </View>

          {/* Scheduled days pill (only when not every day) */}
          {hasCustomDays && (
            <View style={styles.daysRow}>
              {DAY_ABBR.map((d, i) => {
                const active = habit.scheduledDays!.includes(i);
                return (
                  <View
                    key={i}
                    style={[
                      styles.dayPill,
                      {
                        backgroundColor: active ? colors.primary + "20" : "transparent",
                        borderColor: active ? colors.primary + "50" : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayPillText,
                        { color: active ? colors.primary : colors.mutedForeground, fontFamily: "Inter_500Medium" },
                      ]}
                    >
                      {d}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Delete (optional) */}
        {showDelete && onDelete && (
          <TouchableOpacity
            onPress={() => onDelete(habit)}
            style={styles.deleteBtn}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}

        {/* Check button */}
        <Pressable onPress={handleToggle} style={styles.checkBtn} hitSlop={10}>
          <View
            style={[
              styles.checkCircle,
              {
                backgroundColor: habit.completedToday ? colors.primary : "transparent",
                borderColor: habit.completedToday ? colors.primary : colors.border,
              },
            ]}
          >
            {habit.completedToday && <Ionicons name="checkmark" size={16} color="#fff" />}
          </View>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  content: { flex: 1, gap: 4 },
  name: { fontSize: 15 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 2 },
  metaText: { fontSize: 11 },
  weekDots: { flexDirection: "row", gap: 3 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  daysRow: { flexDirection: "row", gap: 4, marginTop: 2 },
  dayPill: {
    width: 22,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayPillText: { fontSize: 9 },
  deleteBtn: { padding: 6 },
  checkBtn: { padding: 4 },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

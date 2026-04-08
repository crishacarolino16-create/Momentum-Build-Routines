import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AvatarDisplay, getAvatarStateColor, getAvatarStateLabel } from "@/components/AvatarDisplay";
import { HabitCard } from "@/components/HabitCard";
import { MomentumScore } from "@/components/MomentumScore";
import { Habit, isScheduledForDate, isScheduledToday, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

// ─── Coin badge ───────────────────────────────────────────────────────────────

function CoinBadge({ coins }: { coins: number }) {
  const colors = useColors();
  return (
    <View style={[styles.coinBadge, { backgroundColor: colors.gold + "20", borderColor: colors.gold + "40", borderRadius: 20 }]}>
      <Ionicons name="star" size={14} color={colors.gold} />
      <Text style={[styles.coinText, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{coins}</Text>
    </View>
  );
}

// ─── Month Calendar ───────────────────────────────────────────────────────────

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DOW_SHORT = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function MonthCalendar({ habits }: { habits: Habit[] }) {
  const colors = useColors();
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<{ date: Date; dateStr: string } | null>(null);

  const year  = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDow     = new Date(year, month, 1).getDay();
  const daysInMonth  = new Date(year, month + 1, 0).getDate();

  // Build cell array: nulls for padding, then day numbers
  const cells: (number | null)[] = [
    ...Array<null>(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const getCompletionData = (day: number) => {
    const date = new Date(year, month, day);
    const dateStr = date.toDateString();
    const isFuture = date > today;
    if (isFuture) return { color: "transparent", pct: 0, isFuture: true, dateStr };

    const scheduled = habits.filter((h) => isScheduledForDate(h, date));
    if (scheduled.length === 0) return { color: colors.border, pct: 0, isFuture: false, dateStr };

    const done = scheduled.filter((h) => h.completedDates.includes(dateStr)).length;
    const pct  = done / scheduled.length;

    const color =
      pct >= 1   ? colors.success :
      pct >= 0.5 ? colors.orange  :
      pct >  0   ? colors.warning :
      colors.muted;

    return { color, pct, isFuture: false, dateStr };
  };

  const isToday = (day: number) => {
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => {
    const next = new Date(year, month + 1, 1);
    if (next <= new Date(today.getFullYear(), today.getMonth(), 1)) setViewDate(next);
  };
  const canGoNext = new Date(year, month + 1, 1) <= new Date(today.getFullYear(), today.getMonth(), 1);

  // Get habits completed on selected day
  const selectedHabits = selectedDay
    ? habits.filter((h) => isScheduledForDate(h, selectedDay.date)).map((h) => ({
        ...h,
        doneOnDay: h.completedDates.includes(selectedDay.dateStr),
      }))
    : [];

  return (
    <View style={styles.calSection}>
      {/* Month nav */}
      <View style={styles.calHeader}>
        <TouchableOpacity onPress={prevMonth} hitSlop={12}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.calMonthTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          {MONTH_NAMES[month]} {year}
        </Text>
        <TouchableOpacity onPress={nextMonth} hitSlop={12} disabled={!canGoNext}>
          <Ionicons name="chevron-forward" size={20} color={canGoNext ? colors.foreground : colors.border} />
        </TouchableOpacity>
      </View>

      {/* Day-of-week header */}
      <View style={styles.calDowRow}>
        {DOW_SHORT.map((d) => (
          <Text key={d} style={[styles.calDowLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            {d}
          </Text>
        ))}
      </View>

      {/* Day grid */}
      <View style={styles.calGrid}>
        {cells.map((day, i) => {
          if (day === null) return <View key={`pad-${i}`} style={styles.calCell} />;
          const data = getCompletionData(day);
          const today_ = isToday(day);
          return (
            <Pressable
              key={day}
              style={styles.calCell}
              onPress={() => {
                if (!data.isFuture) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedDay({ date: new Date(year, month, day), dateStr: data.dateStr });
                }
              }}
            >
              <View
                style={[
                  styles.calDayCircle,
                  {
                    backgroundColor: data.isFuture ? "transparent" : data.color,
                    borderWidth: today_ ? 2 : 0,
                    borderColor: colors.orange,
                    opacity: data.isFuture ? 0.25 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.calDayNum,
                    {
                      color: data.isFuture
                        ? colors.mutedForeground
                        : data.pct >= 1
                        ? "#fff"
                        : today_
                        ? colors.orange
                        : colors.foreground,
                      fontFamily: today_ ? "Inter_700Bold" : "Inter_400Regular",
                    },
                  ]}
                >
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.calLegend}>
        {[
          { color: colors.success, label: "All done" },
          { color: colors.orange,  label: "Partial"  },
          { color: colors.muted,   label: "None"     },
        ].map((l) => (
          <View key={l.label} style={styles.calLegendItem}>
            <View style={[styles.calLegendDot, { backgroundColor: l.color }]} />
            <Text style={[styles.calLegendText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {l.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Day detail modal */}
      <Modal visible={!!selectedDay} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedDay(null)}>
        <View style={[styles.dayModal, { backgroundColor: colors.navyDeep }]}>
          <View style={styles.dayModalHeader}>
            <TouchableOpacity onPress={() => setSelectedDay(null)}>
              <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
            <Text style={[styles.dayModalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
              {selectedDay?.date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView contentContainerStyle={styles.dayModalContent}>
            {selectedHabits.length === 0 ? (
              <Text style={[styles.dayModalEmpty, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
                No habits were scheduled for this day.
              </Text>
            ) : (
              selectedHabits.map((h) => (
                <View
                  key={h.id}
                  style={[
                    styles.dayHabitRow,
                    {
                      backgroundColor: h.doneOnDay ? colors.success + "18" : "rgba(255,255,255,0.05)",
                      borderRadius: 10,
                      borderColor: h.doneOnDay ? colors.success + "40" : "rgba(255,255,255,0.08)",
                    },
                  ]}
                >
                  <Ionicons
                    name={h.doneOnDay ? "checkmark-circle" : "close-circle-outline"}
                    size={22}
                    color={h.doneOnDay ? colors.success : "rgba(255,255,255,0.3)"}
                  />
                  <Text style={[styles.dayHabitName, {
                    color: h.doneOnDay ? "#fff" : "rgba(255,255,255,0.5)",
                    fontFamily: h.doneOnDay ? "Inter_600SemiBold" : "Inter_400Regular",
                    textDecorationLine: "none",
                  }]}>
                    {h.name}
                  </Text>
                  <Text style={[styles.dayHabitCategory, { color: "rgba(255,255,255,0.3)", fontFamily: "Inter_400Regular" }]}>
                    {h.category}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad    = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, avatar, habits, momentumScore, completeHabit, uncompleteHabit } = useApp();
  const scrollAnim = useRef(new Animated.Value(0)).current;

  const todayHabits     = habits.filter(isScheduledToday);
  const completedToday  = todayHabits.filter((h) => h.completedToday).length;
  const totalToday      = todayHabits.length;
  const allDone         = completedToday === totalToday && totalToday > 0;

  const stateColor = avatar ? getAvatarStateColor(avatar.state, colors.orange, colors.gold) : colors.mutedForeground;
  const stateLabel = avatar ? getAvatarStateLabel(avatar.state) : "Off Day";

  const headerBg = scrollAnim.interpolate({
    inputRange: [0, 80],
    outputRange: ["transparent", colors.navyDeep],
    extrapolate: "clamp",
  });

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.stickyHeader, { backgroundColor: headerBg, paddingTop: topPad }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Morning, {user?.name?.split(" ")[0] ?? "Athlete"}
            </Text>
            <Text style={[styles.date, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{today}</Text>
          </View>
          {user && <CoinBadge coins={user.coins} />}
        </View>
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollAnim } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 56, paddingBottom: bottomPad + 90 }]}
      >
        {/* ── Avatar + Score card ── */}
        <View style={[styles.avatarCard, { backgroundColor: colors.navyDeep, borderRadius: colors.radius + 4 }]}>
          <View style={styles.avatarCardTop}>
            <View style={styles.statePill}>
              <View style={[styles.stateDot, { backgroundColor: stateColor }]} />
              <Text style={[styles.stateLabel, { color: stateColor, fontFamily: "Inter_600SemiBold" }]}>{stateLabel}</Text>
            </View>
            <Text style={[styles.levelText, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
              LVL {avatar?.level ?? 1}
            </Text>
          </View>

          {/* Avatar centered */}
          <View style={styles.avatarCenter}>
            {avatar ? (
              <AvatarDisplay avatar={avatar} size="medium" animated />
            ) : (
              <Ionicons name="person-circle" size={100} color="rgba(255,255,255,0.2)" />
            )}
          </View>

          {/* Score strip below avatar */}
          <View style={[styles.scoreStrip, { borderTopColor: "rgba(255,255,255,0.07)" }]}>
            <MomentumScore score={momentumScore} size="large" />
          </View>

          {/* XP bar */}
          {avatar && (
            <View style={styles.xpRow}>
              <View style={[styles.xpBar, { backgroundColor: "rgba(255,255,255,0.08)" }]}>
                <View style={[styles.xpFill, { backgroundColor: colors.orange, width: `${Math.min(avatar.xp % 100, 100)}%` as any }]} />
              </View>
              <Text style={[styles.xpText, { color: "rgba(255,255,255,0.35)", fontFamily: "Inter_400Regular" }]}>
                {avatar.xp % 100}/100 XP to Level {avatar.level + 1}
              </Text>
            </View>
          )}
        </View>

        {/* ── Today's habits ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>Today</Text>
            <Text style={[styles.progressText, {
              color: allDone ? colors.success : colors.orange,
              fontFamily: "Inter_600SemiBold",
            }]}>
              {completedToday}/{totalToday}
            </Text>
          </View>

          {totalToday === 0 ? (
            <TouchableOpacity
              style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
              onPress={() => router.push("/(tabs)/habits")}
            >
              <Ionicons name="add-circle-outline" size={32} color={colors.orange} />
              <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                Add your first habit
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Tap to set up your daily training routine
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.habitsList, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              {todayHabits.map((habit, index) => (
                <View key={habit.id}>
                  <HabitCard
                    habit={habit}
                    onComplete={(id) => {
                      completeHabit(id);
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }}
                    onUncomplete={uncompleteHabit}
                  />
                  {index < todayHabits.length - 1 && (
                    <View style={[styles.separator, { backgroundColor: colors.border }]} />
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* All-done banner */}
        {allDone && totalToday > 0 && (
          <View style={[styles.allDoneBanner, { backgroundColor: colors.success + "15", borderColor: colors.success + "30", borderRadius: colors.radius }]}>
            <Ionicons name="trophy" size={24} color={colors.success} />
            <View>
              <Text style={[styles.allDoneTitle, { color: colors.success, fontFamily: "Inter_700Bold" }]}>
                All done today!
              </Text>
              <Text style={[styles.allDoneSub, { color: colors.success + "99", fontFamily: "Inter_400Regular" }]}>
                +10 coins earned. Keep your streak alive tomorrow.
              </Text>
            </View>
          </View>
        )}

        {/* ── Month Calendar ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Progress Calendar
          </Text>
          <View style={[styles.calCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <MonthCalendar habits={habits} />
          </View>
        </View>

        {/* ── Streak Highlights ── */}
        {habits.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Streak Highlights
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.streakScroll}>
              {[...habits].sort((a, b) => b.streak - a.streak).slice(0, 6).map((h) => (
                <View key={h.id} style={[styles.streakCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
                  <Ionicons
                    name="flame"
                    size={20}
                    color={h.streak >= 7 ? colors.gold : h.streak >= 3 ? colors.orange : colors.mutedForeground}
                  />
                  <Text style={[styles.streakNum, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>{h.streak}</Text>
                  <Text style={[styles.streakName, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>
                    {h.name}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stickyHeader: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 10,
    paddingHorizontal: 20, paddingBottom: 10,
  },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 10 },
  greeting: { fontSize: 22, lineHeight: 28 },
  date: { fontSize: 13, marginTop: 2 },
  coinBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  coinText: { fontSize: 15 },

  scroll: { paddingHorizontal: 20, gap: 20 },

  // Avatar card
  avatarCard: { padding: 20, gap: 14 },
  avatarCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statePill: { flexDirection: "row", alignItems: "center", gap: 6 },
  stateDot: { width: 8, height: 8, borderRadius: 4 },
  stateLabel: { fontSize: 13 },
  levelText: { fontSize: 14 },
  avatarCenter: { alignItems: "center" },
  scoreStrip: { alignItems: "center", paddingTop: 16, borderTopWidth: 1 },
  xpRow: { gap: 5 },
  xpBar: { height: 4, borderRadius: 2, overflow: "hidden" },
  xpFill: { height: "100%", borderRadius: 2 },
  xpText: { fontSize: 11, textAlign: "right" },

  // Sections
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 20 },
  progressText: { fontSize: 15 },

  emptyState: { padding: 32, alignItems: "center", gap: 10, borderWidth: 1, borderStyle: "dashed" },
  emptyTitle: { fontSize: 16 },
  emptySubtitle: { fontSize: 13, textAlign: "center" },

  habitsList: { borderWidth: 1, overflow: "hidden" },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 70 },

  allDoneBanner: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderWidth: 1 },
  allDoneTitle: { fontSize: 15 },
  allDoneSub: { fontSize: 12, marginTop: 2 },

  // Calendar
  calCard: { borderWidth: 1, overflow: "hidden" },
  calSection: { paddingVertical: 12, paddingHorizontal: 14, gap: 10 },
  calHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4 },
  calMonthTitle: { fontSize: 15 },
  calDowRow: { flexDirection: "row" },
  calDowLabel: { flex: 1, textAlign: "center", fontSize: 11 },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: { width: "14.285714%", alignItems: "center", paddingVertical: 3 },
  calDayCircle: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: "center", justifyContent: "center",
  },
  calDayNum: { fontSize: 12 },
  calLegend: { flexDirection: "row", gap: 16, justifyContent: "center" },
  calLegendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  calLegendDot: { width: 10, height: 10, borderRadius: 5 },
  calLegendText: { fontSize: 11 },

  // Day modal
  dayModal: { flex: 1 },
  dayModalHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)",
  },
  dayModalTitle: { fontSize: 16 },
  dayModalContent: { padding: 20, gap: 10 },
  dayModalEmpty: { textAlign: "center", marginTop: 40, fontSize: 14 },
  dayHabitRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderWidth: 1 },
  dayHabitName: { flex: 1, fontSize: 15 },
  dayHabitCategory: { fontSize: 11 },

  // Streaks
  streakScroll: { marginHorizontal: -20, paddingHorizontal: 20 },
  streakCard: { alignItems: "center", padding: 16, marginRight: 12, gap: 4, borderWidth: 1, minWidth: 80, maxWidth: 100 },
  streakNum: { fontSize: 22 },
  streakName: { fontSize: 11, textAlign: "center" },
});

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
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
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function CoinBadge({ coins }: { coins: number }) {
  const colors = useColors();
  return (
    <View style={[styles.coinBadge, { backgroundColor: colors.gold + "20", borderColor: colors.gold + "40", borderRadius: 20 }]}>
      <Ionicons name="star" size={14} color={colors.gold} />
      <Text style={[styles.coinText, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{coins}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, avatar, habits, momentumScore, completeHabit } = useApp();
  const scrollAnim = useRef(new Animated.Value(0)).current;

  const todayHabits = habits.filter((h) => h.frequency === "daily");
  const completedToday = todayHabits.filter((h) => h.completedToday).length;
  const totalToday = todayHabits.length;
  const allDone = completedToday === totalToday && totalToday > 0;

  const stateColor = avatar
    ? getAvatarStateColor(avatar.state, colors.orange, colors.gold)
    : colors.mutedForeground;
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
            <Text style={[styles.greeting, { color: colors.navyDeep, fontFamily: "Inter_700Bold" }]}>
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
        <View style={[styles.avatarCard, { backgroundColor: colors.navyDeep, borderRadius: colors.radius + 4 }]}>
          <View style={styles.avatarCardTop}>
            <View style={styles.statePill}>
              <View style={[styles.stateDot, { backgroundColor: stateColor }]} />
              <Text style={[styles.stateLabel, { color: stateColor, fontFamily: "Inter_600SemiBold" }]}>{stateLabel}</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={[styles.levelText, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
                LVL {avatar?.level ?? 1}
              </Text>
            </View>
          </View>

          <View style={styles.avatarCenterRow}>
            {avatar ? (
              <AvatarDisplay avatar={avatar} size="large" animated />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person-circle" size={120} color="rgba(255,255,255,0.2)" />
              </View>
            )}

            <View style={styles.scoreColumn}>
              <MomentumScore score={momentumScore} size="large" />
              <Text style={[styles.scoreSublabel, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
                Momentum Score
              </Text>
            </View>
          </View>

          {avatar && (
            <View style={styles.xpRow}>
              <View style={[styles.xpBar, { backgroundColor: "rgba(255,255,255,0.1)" }]}>
                <View
                  style={[
                    styles.xpFill,
                    {
                      backgroundColor: colors.orange,
                      width: `${Math.min((avatar.xp % 100), 100)}%`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.xpText, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
                {avatar.xp % 100}/100 XP
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Today
            </Text>
            <View style={styles.progressPill}>
              <Text style={[styles.progressText, { color: allDone ? colors.success : colors.orange, fontFamily: "Inter_600SemiBold" }]}>
                {completedToday}/{totalToday}
              </Text>
            </View>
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
                    onPress={() => router.push("/(tabs)/habits")}
                  />
                  {index < todayHabits.length - 1 && (
                    <View style={[styles.separator, { backgroundColor: colors.border }]} />
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {allDone && totalToday > 0 && (
          <View style={[styles.allDoneBanner, { backgroundColor: colors.success + "15", borderColor: colors.success + "30", borderRadius: colors.radius }]}>
            <Ionicons name="trophy" size={24} color={colors.success} />
            <View>
              <Text style={[styles.allDoneTitle, { color: colors.success, fontFamily: "Inter_700Bold" }]}>
                All done today!
              </Text>
              <Text style={[styles.allDoneSubtitle, { color: colors.success + "99", fontFamily: "Inter_400Regular" }]}>
                +10 coins earned. Keep your streak alive tomorrow.
              </Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Streak Highlights
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.streakScroll}>
            {habits.sort((a, b) => b.streak - a.streak).slice(0, 5).map((h) => (
              <View key={h.id} style={[styles.streakCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
                <Ionicons name="flame" size={20} color={h.streak >= 7 ? colors.gold : h.streak >= 3 ? colors.orange : colors.mutedForeground} />
                <Text style={[styles.streakNum, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>{h.streak}</Text>
                <Text style={[styles.streakName, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{h.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stickyHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
  },
  greeting: { fontSize: 22, lineHeight: 28 },
  date: { fontSize: 13, marginTop: 2 },
  coinBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  coinText: { fontSize: 15 },
  scroll: { paddingHorizontal: 20, gap: 20 },
  avatarCard: {
    padding: 20,
    gap: 16,
  },
  avatarCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statePill: { flexDirection: "row", alignItems: "center", gap: 6 },
  stateDot: { width: 8, height: 8, borderRadius: 4 },
  stateLabel: { fontSize: 13 },
  levelBadge: {},
  levelText: { fontSize: 14 },
  avatarCenterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  avatarPlaceholder: { alignItems: "center", justifyContent: "center" },
  scoreColumn: { alignItems: "center", gap: 8 },
  scoreSublabel: { fontSize: 11, textAlign: "center" },
  xpRow: { gap: 6 },
  xpBar: { height: 4, borderRadius: 2, overflow: "hidden" },
  xpFill: { height: "100%", borderRadius: 2 },
  xpText: { fontSize: 11, textAlign: "right" },
  section: { gap: 12 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 20 },
  progressPill: {},
  progressText: { fontSize: 15 },
  emptyState: {
    padding: 32,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  emptyTitle: { fontSize: 16 },
  emptySubtitle: { fontSize: 13, textAlign: "center" },
  habitsList: { borderWidth: 1, overflow: "hidden" },
  separator: { height: 1, marginLeft: 70 },
  allDoneBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderWidth: 1,
  },
  allDoneTitle: { fontSize: 15 },
  allDoneSubtitle: { fontSize: 12, marginTop: 2 },
  streakScroll: { marginHorizontal: -20, paddingHorizontal: 20 },
  streakCard: {
    alignItems: "center",
    padding: 16,
    marginRight: 12,
    gap: 4,
    borderWidth: 1,
    minWidth: 80,
  },
  streakNum: { fontSize: 22 },
  streakName: { fontSize: 11, textAlign: "center" },
});

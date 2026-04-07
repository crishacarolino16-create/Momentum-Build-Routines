import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Habit, useApp } from "@/context/AppContext";
import { HABIT_TEMPLATES, HabitTemplate } from "@/data/habitTemplates";
import { useColors } from "@/hooks/useColors";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function templateToHabit(t: HabitTemplate): Habit {
  return {
    id: generateId(),
    name: t.name,
    icon: t.icon,
    frequency: t.frequency,
    streak: 0,
    completedToday: false,
    completedDates: [],
    weight: t.weight,
    category: t.category,
  };
}

export default function HabitTemplatesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { avatar, addHabit, setHasOnboarded, setUser, user } = useApp();
  const archetype = avatar?.archetype ?? "runner";
  const templates = HABIT_TEMPLATES[archetype] ?? HABIT_TEMPLATES.runner;

  const [selected, setSelected] = useState<Set<string>>(
    new Set(templates.slice(0, 3).map((t) => t.id))
  );

  const toggleTemplate = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleStart = () => {
    const selectedTemplates = templates.filter((t) => selected.has(t.id));
    selectedTemplates.forEach((t) => addHabit(templateToHabit(t)));
    if (user) {
      setUser({ ...user, onboardingComplete: true, coins: user.coins });
    }
    setHasOnboarded(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navyDeep }]}>
      <View style={[styles.header, { paddingTop: topPad + 20 }]}>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((step) => (
            <View key={step} style={[styles.stepDot, { backgroundColor: step <= 3 ? colors.orange : "rgba(255,255,255,0.2)", width: step === 3 ? 24 : 8, borderRadius: 4 }]} />
          ))}
        </View>
        <Text style={[styles.title, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
          Pick your habits
        </Text>
        <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.55)", fontFamily: "Inter_400Regular" }]}>
          These are pre-built for your archetype. You can add and change habits anytime.
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {templates.map((template) => {
          const isSelected = selected.has(template.id);
          return (
            <TouchableOpacity
              key={template.id}
              onPress={() => toggleTemplate(template.id)}
              style={[
                styles.habitCard,
                {
                  backgroundColor: isSelected ? colors.orange + "18" : "rgba(255,255,255,0.05)",
                  borderColor: isSelected ? colors.orange : "rgba(255,255,255,0.1)",
                  borderRadius: colors.radius,
                },
              ]}
              activeOpacity={0.8}
            >
              <View style={[styles.cardLeft, { backgroundColor: (isSelected ? colors.orange : "rgba(255,255,255,0.08)") + "", borderRadius: 12 }]}>
                <Ionicons
                  name="flash"
                  size={20}
                  color={isSelected ? colors.orange : "rgba(255,255,255,0.4)"}
                />
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.habitName, { color: isSelected ? "#fff" : "rgba(255,255,255,0.8)", fontFamily: "Inter_600SemiBold" }]}>
                  {template.name}
                </Text>
                <View style={styles.metaRow}>
                  <View style={[styles.badge, { backgroundColor: "rgba(255,255,255,0.08)" }]}>
                    <Text style={[styles.badgeText, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>
                      {template.category}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: "rgba(255,255,255,0.08)" }]}>
                    <Text style={[styles.badgeText, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>
                      {template.frequency}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={[styles.checkCircle, { borderColor: isSelected ? colors.orange : "rgba(255,255,255,0.2)", backgroundColor: isSelected ? colors.orange : "transparent", borderRadius: 14 }]}>
                {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={[styles.coinReward, { backgroundColor: colors.gold + "15", borderColor: colors.gold + "30", borderRadius: colors.radius }]}>
          <Ionicons name="star" size={20} color={colors.gold} />
          <Text style={[styles.coinText, { color: colors.gold, fontFamily: "Inter_500Medium" }]}>
            You start with 50 Momentum Coins — check the store
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <Text style={[styles.selectedCount, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>
          {selected.size} habits selected
        </Text>
        <TouchableOpacity
          style={[styles.startBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}
          onPress={handleStart}
          activeOpacity={0.85}
        >
          <Ionicons name="flash" size={20} color="#fff" />
          <Text style={[styles.startBtnText, { fontFamily: "Inter_700Bold" }]}>Start Momentum</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 16, gap: 14 },
  stepIndicator: { flexDirection: "row", gap: 6, alignItems: "center" },
  stepDot: { height: 8 },
  title: { fontSize: 28, lineHeight: 36 },
  subtitle: { fontSize: 15, lineHeight: 22 },
  scroll: { flex: 1 },
  list: { paddingHorizontal: 24, gap: 10 },
  habitCard: { flexDirection: "row", alignItems: "center", padding: 16, borderWidth: 1.5, gap: 12 },
  cardLeft: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  cardContent: { flex: 1, gap: 6 },
  habitName: { fontSize: 15 },
  metaRow: { flexDirection: "row", gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11 },
  checkCircle: { width: 28, height: 28, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  coinReward: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderWidth: 1, marginTop: 8 },
  coinText: { flex: 1, fontSize: 13 },
  footer: { paddingHorizontal: 24, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)", gap: 10 },
  selectedCount: { textAlign: "center", fontSize: 13 },
  startBtn: { height: 56, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  startBtnText: { color: "#fff", fontSize: 17 },
});

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HabitCard } from "@/components/HabitCard";
import { GradientHeader } from "@/components/GradientHeader";
import { Habit, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const HABIT_ICON_OPTIONS = ["run", "lift", "stretch", "water", "sleep", "meditate", "nutrition", "cardio", "journal", "mobility"];
const ICON_NAMES: Record<string, string> = {
  run: "footsteps",
  lift: "barbell",
  stretch: "body",
  water: "water",
  sleep: "moon",
  meditate: "sparkles",
  nutrition: "nutrition",
  cardio: "heart",
  journal: "journal",
  mobility: "fitness",
};

function AddHabitModal({ visible, onClose, onAdd }: {
  visible: boolean;
  onClose: () => void;
  onAdd: (h: Habit) => void;
}) {
  const colors = useColors();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("run");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
  const [category, setCategory] = useState("Training");

  const categories = ["Training", "Recovery", "Nutrition", "Mental", "Lifestyle"];

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd({
      id: generateId(),
      name: name.trim(),
      icon,
      frequency,
      streak: 0,
      completedToday: false,
      completedDates: [],
      weight: 2,
      category,
    });
    setName("");
    setIcon("run");
    setFrequency("daily");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modal, { backgroundColor: colors.navyDeep }]}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>New Habit</Text>
          <TouchableOpacity onPress={handleAdd} disabled={!name.trim()}>
            <Text style={[styles.addBtn, { color: name.trim() ? colors.orange : "rgba(255,255,255,0.3)", fontFamily: "Inter_600SemiBold" }]}>Add</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.modalContent}>
          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Habit Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_400Regular" }]}
            placeholder="e.g. Morning Run"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={name}
            onChangeText={setName}
            autoFocus
          />

          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Icon</Text>
          <View style={styles.iconGrid}>
            {HABIT_ICON_OPTIONS.map((ic) => (
              <Pressable
                key={ic}
                onPress={() => { setIcon(ic); Haptics.selectionAsync(); }}
                style={[styles.iconOption, { backgroundColor: icon === ic ? colors.orange + "30" : "rgba(255,255,255,0.06)", borderColor: icon === ic ? colors.orange : "rgba(255,255,255,0.1)", borderRadius: colors.radius - 2 }]}
              >
                <Ionicons name={ICON_NAMES[ic] as any || "flash"} size={22} color={icon === ic ? colors.orange : "rgba(255,255,255,0.5)"} />
                <Text style={[styles.iconLabel, { color: icon === ic ? colors.orange : "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>{ic}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Frequency</Text>
          <View style={styles.freqRow}>
            {(["daily", "weekly"] as const).map((f) => (
              <Pressable
                key={f}
                onPress={() => setFrequency(f)}
                style={[styles.freqBtn, { backgroundColor: frequency === f ? colors.orange : "rgba(255,255,255,0.06)", borderRadius: colors.radius }]}
              >
                <Text style={[styles.freqBtnText, { color: frequency === f ? "#fff" : "rgba(255,255,255,0.5)", fontFamily: frequency === f ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Category</Text>
          <View style={styles.categoryRow}>
            {categories.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.catChip, { backgroundColor: category === cat ? colors.orange + "30" : "rgba(255,255,255,0.06)", borderColor: category === cat ? colors.orange : "rgba(255,255,255,0.1)", borderRadius: 20 }]}
              >
                <Text style={[styles.catText, { color: category === cat ? colors.orange : "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>{cat}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function HabitsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { habits, completeHabit, uncompleteHabit, addHabit, deleteHabit } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "done" | "pending">("all");

  const dailyHabits = habits.filter((h) => h.frequency === "daily");
  const weeklyHabits = habits.filter((h) => h.frequency === "weekly");

  const filterHabits = (list: Habit[]) => {
    if (filter === "done") return list.filter((h) => h.completedToday);
    if (filter === "pending") return list.filter((h) => !h.completedToday);
    return list;
  };

  const handleDelete = (habit: { id: string; name: string }) => {
    Alert.alert("Delete Habit", `Remove "${habit.name}" from your routine?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => { deleteHabit(habit.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); },
      },
    ]);
  };

  const completedToday = habits.filter((h) => h.completedToday).length;
  const totalToday = dailyHabits.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GradientHeader
        title="Habits"
        subtitle={`${completedToday}/${totalToday} done today`}
        right={
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            style={[styles.addHabitBtn, { backgroundColor: colors.orange, borderRadius: 20 }]}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        }
      />

      <View style={[styles.filterRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {(["all", "pending", "done"] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterChip, { backgroundColor: filter === f ? colors.primary : "transparent", borderRadius: 20 }]}
          >
            <Text style={[styles.filterText, { color: filter === f ? "#fff" : colors.mutedForeground, fontFamily: filter === f ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}
      >
        {dailyHabits.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>DAILY</Text>
            <View style={[styles.habitGroup, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              {filterHabits(dailyHabits).map((habit, index, arr) => (
                <View key={habit.id}>
                  <HabitCard
                    habit={habit}
                    onComplete={completeHabit}
                    onUncomplete={uncompleteHabit}
                    onLongPress={handleDelete}
                  />
                  {index < arr.length - 1 && (
                    <View style={[styles.separator, { backgroundColor: colors.border }]} />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {weeklyHabits.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>WEEKLY</Text>
            <View style={[styles.habitGroup, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              {filterHabits(weeklyHabits).map((habit, index, arr) => (
                <View key={habit.id}>
                  <HabitCard
                    habit={habit}
                    onComplete={completeHabit}
                    onUncomplete={uncompleteHabit}
                    onLongPress={handleDelete}
                  />
                  {index < arr.length - 1 && (
                    <View style={[styles.separator, { backgroundColor: colors.border }]} />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {habits.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>No habits yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Tap the + button to add your first habit
            </Text>
          </View>
        )}
      </ScrollView>

      <AddHabitModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addHabit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  addHabitBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  filterChip: { paddingHorizontal: 16, paddingVertical: 6 },
  filterText: { fontSize: 13 },
  scroll: { paddingHorizontal: 20, paddingTop: 16, gap: 20 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 11, letterSpacing: 1.5 },
  habitGroup: { borderWidth: 1, overflow: "hidden" },
  separator: { height: 1, marginLeft: 70 },
  emptyState: { padding: 48, alignItems: "center", gap: 12, borderWidth: 1 },
  emptyTitle: { fontSize: 18 },
  emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  modalTitle: { fontSize: 17 },
  addBtn: { fontSize: 16 },
  modalContent: { padding: 20, gap: 16 },
  fieldLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1 },
  input: { height: 52, paddingHorizontal: 16, fontSize: 15, borderWidth: 1 },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  iconOption: {
    width: 70,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 1,
  },
  iconLabel: { fontSize: 10 },
  freqRow: { flexDirection: "row", gap: 12 },
  freqBtn: { flex: 1, height: 48, alignItems: "center", justifyContent: "center" },
  freqBtnText: { fontSize: 15 },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  catText: { fontSize: 13 },
});

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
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
import { Habit, isScheduledToday, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const HABIT_ICON_OPTIONS = [
  "run", "lift", "stretch", "water", "sleep",
  "meditate", "nutrition", "cardio", "journal", "mobility",
];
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

const DAY_FULL  = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ALL_DAYS  = [0, 1, 2, 3, 4, 5, 6];

function formatSchedule(scheduledDays?: number[]): string {
  if (!scheduledDays || scheduledDays.length === 0 || scheduledDays.length === 7) return "Every day";
  if (scheduledDays.length === 5 && !scheduledDays.includes(0) && !scheduledDays.includes(6)) return "Weekdays";
  if (scheduledDays.length === 2 && scheduledDays.includes(0) && scheduledDays.includes(6)) return "Weekends";
  return scheduledDays.map((d) => DAY_FULL[d]).join(" · ");
}

// ─── Add Habit Modal ──────────────────────────────────────────────────────────

function AddHabitModal({ visible, onClose, onAdd }: {
  visible: boolean;
  onClose: () => void;
  onAdd: (h: Habit) => void;
}) {
  const colors = useColors();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("run");
  const [scheduledDays, setScheduledDays] = useState<number[]>([...ALL_DAYS]);
  const [category, setCategory] = useState("Training");

  const categories = ["Training", "Recovery", "Nutrition", "Mental", "Lifestyle"];

  const toggleDay = (dow: number) => {
    Haptics.selectionAsync();
    setScheduledDays((prev) => {
      if (prev.includes(dow)) {
        const next = prev.filter((d) => d !== dow);
        return next.length === 0 ? [dow] : next; // must keep at least 1
      }
      return [...prev, dow].sort((a, b) => a - b);
    });
  };

  const handleAdd = () => {
    if (!name.trim()) return;
    const isEveryDay = scheduledDays.length === 7;
    onAdd({
      id: generateId(),
      name: name.trim(),
      icon,
      frequency: isEveryDay ? "daily" : "weekly",
      scheduledDays: isEveryDay ? [] : scheduledDays,
      streak: 0,
      completedToday: false,
      completedDates: [],
      weight: 2,
      category,
    });
    setName("");
    setIcon("run");
    setScheduledDays([...ALL_DAYS]);
    setCategory("Training");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  const allSelected = scheduledDays.length === 7;
  const weekdays = [1, 2, 3, 4, 5];
  const weekends = [0, 6];
  const isWeekdays = scheduledDays.length === 5 && weekdays.every((d) => scheduledDays.includes(d));
  const isWeekends = scheduledDays.length === 2 && weekends.every((d) => scheduledDays.includes(d));

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modal, { backgroundColor: colors.navyDeep }]}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>New Habit</Text>
          <TouchableOpacity onPress={handleAdd} disabled={!name.trim()}>
            <Text style={[styles.addBtn, {
              color: name.trim() ? colors.orange : "rgba(255,255,255,0.3)",
              fontFamily: "Inter_600SemiBold",
            }]}>Add</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.modalContent}>
          {/* Name */}
          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Habit Name</Text>
          <TextInput
            style={[styles.input, {
              backgroundColor: "rgba(255,255,255,0.08)", color: "#fff",
              borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)",
              fontFamily: "Inter_400Regular",
            }]}
            placeholder="e.g. Morning Run"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={name}
            onChangeText={setName}
            autoFocus
          />

          {/* Icon */}
          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Icon</Text>
          <View style={styles.iconGrid}>
            {HABIT_ICON_OPTIONS.map((ic) => (
              <Pressable
                key={ic}
                onPress={() => { setIcon(ic); Haptics.selectionAsync(); }}
                style={[styles.iconOption, {
                  backgroundColor: icon === ic ? colors.orange + "30" : "rgba(255,255,255,0.06)",
                  borderColor: icon === ic ? colors.orange : "rgba(255,255,255,0.1)",
                  borderRadius: colors.radius - 2,
                }]}
              >
                <Ionicons name={(ICON_NAMES[ic] ?? "flash") as any} size={22} color={icon === ic ? colors.orange : "rgba(255,255,255,0.5)"} />
                <Text style={[styles.iconLabel, { color: icon === ic ? colors.orange : "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
                  {ic}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Day schedule */}
          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Schedule</Text>

          {/* Quick presets */}
          <View style={styles.presetRow}>
            {[
              { label: "Every Day", days: ALL_DAYS, active: allSelected },
              { label: "Weekdays",   days: weekdays,   active: isWeekdays  },
              { label: "Weekends",   days: weekends,   active: isWeekends  },
            ].map((p) => (
              <Pressable
                key={p.label}
                onPress={() => { setScheduledDays([...p.days]); Haptics.selectionAsync(); }}
                style={[styles.presetChip, {
                  backgroundColor: p.active ? colors.orange + "30" : "rgba(255,255,255,0.06)",
                  borderColor: p.active ? colors.orange : "rgba(255,255,255,0.1)",
                  borderRadius: 20,
                }]}
              >
                <Text style={[styles.presetText, {
                  color: p.active ? colors.orange : "rgba(255,255,255,0.5)",
                  fontFamily: "Inter_500Medium",
                }]}>{p.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Day grid */}
          <View style={styles.dayGrid}>
            {DAY_FULL.map((label, dow) => {
              const sel = scheduledDays.includes(dow);
              return (
                <Pressable
                  key={dow}
                  onPress={() => toggleDay(dow)}
                  style={[styles.dayCell, {
                    backgroundColor: sel ? colors.orange : "rgba(255,255,255,0.06)",
                    borderColor: sel ? colors.orange : "rgba(255,255,255,0.1)",
                    borderRadius: 10,
                  }]}
                >
                  <Text style={[styles.dayCellLabel, {
                    color: sel ? "#fff" : "rgba(255,255,255,0.4)",
                    fontFamily: sel ? "Inter_700Bold" : "Inter_400Regular",
                  }]}>{label[0]}</Text>
                  <Text style={[styles.dayCellSub, {
                    color: sel ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)",
                    fontFamily: "Inter_400Regular",
                  }]}>{label.slice(1)}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Category */}
          <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Category</Text>
          <View style={styles.categoryRow}>
            {categories.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.catChip, {
                  backgroundColor: category === cat ? colors.orange + "30" : "rgba(255,255,255,0.06)",
                  borderColor: category === cat ? colors.orange : "rgba(255,255,255,0.1)",
                  borderRadius: 20,
                }]}
              >
                <Text style={[styles.catText, {
                  color: category === cat ? colors.orange : "rgba(255,255,255,0.5)",
                  fontFamily: "Inter_400Regular",
                }]}>{cat}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function HabitsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { habits, completeHabit, uncompleteHabit, addHabit, deleteHabit } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "done" | "pending">("all");
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  const todayHabits  = habits.filter(isScheduledToday);
  const otherHabits  = habits.filter((h) => !isScheduledToday(h));

  const completedToday = todayHabits.filter((h) => h.completedToday).length;
  const totalToday     = todayHabits.length;

  const applyFilter = (list: Habit[]) => {
    if (filter === "done")    return list.filter((h) => h.completedToday);
    if (filter === "pending") return list.filter((h) => !h.completedToday);
    return list;
  };

  const handleDelete = (habit: Habit) => {
    setDeleteTarget(habit);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteHabit(deleteTarget.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setDeleteTarget(null);
  };

  const renderSection = (title: string, list: Habit[]) => {
    const filtered = applyFilter(list);
    if (filtered.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          {title}
        </Text>
        <View style={[styles.habitGroup, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          {filtered.map((habit, i, arr) => (
            <View key={habit.id}>
              <HabitCard
                habit={habit}
                onComplete={completeHabit}
                onUncomplete={uncompleteHabit}
                onDelete={handleDelete}
                showDelete
              />
              {i < arr.length - 1 && (
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </View>
      </View>
    );
  };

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

      {/* Filter chips */}
      <View style={[styles.filterRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {(["all", "pending", "done"] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterChip, {
              backgroundColor: filter === f ? colors.primary : "transparent",
              borderRadius: 20,
            }]}
          >
            <Text style={[styles.filterText, {
              color: filter === f ? "#fff" : colors.mutedForeground,
              fontFamily: filter === f ? "Inter_600SemiBold" : "Inter_400Regular",
            }]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}
      >
        {habits.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              No habits yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Tap the + button above to add your first habit
            </Text>
            <TouchableOpacity
              onPress={() => setShowAddModal(true)}
              style={[styles.emptyAddBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}
            >
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={[styles.emptyAddText, { fontFamily: "Inter_600SemiBold" }]}>Add a Habit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {renderSection(`TODAY  ·  ${completedToday}/${totalToday}`, todayHabits)}
            {otherHabits.length > 0 && renderSection("OTHER DAYS", otherHabits)}
          </>
        )}
      </ScrollView>

      <AddHabitModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addHabit}
      />

      {/* Delete confirmation modal */}
      <Modal transparent animationType="fade" visible={!!deleteTarget} onRequestClose={() => setDeleteTarget(null)}>
        <Pressable style={styles.deleteOverlay} onPress={() => setDeleteTarget(null)}>
          <Pressable onPress={() => {}} style={[styles.deleteDialog, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}>
            <View style={[styles.deleteIconWrap, { backgroundColor: colors.destructive + "15", borderRadius: 30 }]}>
              <Ionicons name="trash" size={28} color={colors.destructive} />
            </View>
            <Text style={[styles.deleteTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Delete Habit
            </Text>
            <Text style={[styles.deleteBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Permanently remove "{deleteTarget?.name}"? All streaks and history will be lost. This cannot be undone.
            </Text>
            <View style={styles.deleteBtns}>
              <TouchableOpacity onPress={() => setDeleteTarget(null)}
                style={[styles.deleteBtn, { backgroundColor: "rgba(255,255,255,0.07)", borderRadius: colors.radius }]}>
                <Text style={[styles.deleteBtnText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Keep It</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={confirmDelete}
                style={[styles.deleteBtn, { backgroundColor: colors.destructive, borderRadius: colors.radius }]}>
                <Text style={[styles.deleteBtnText, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  scroll: { paddingHorizontal: 20, paddingTop: 16, gap: 24 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 11, letterSpacing: 1.5 },
  habitGroup: { borderWidth: 1, overflow: "hidden" },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 70 },
  emptyState: { padding: 48, alignItems: "center", gap: 12, borderWidth: 1 },
  emptyTitle: { fontSize: 18 },
  emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  emptyAddBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 20, paddingVertical: 12, marginTop: 8 },
  emptyAddText: { color: "#fff", fontSize: 15 },

  // Modal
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
  modalContent: { padding: 20, gap: 16, paddingBottom: 40 },
  fieldLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1 },
  input: { height: 52, paddingHorizontal: 16, fontSize: 15, borderWidth: 1 },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  iconOption: {
    width: 68,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 1,
  },
  iconLabel: { fontSize: 10 },
  presetRow: { flexDirection: "row", gap: 8 },
  presetChip: { paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
  presetText: { fontSize: 13 },
  dayGrid: { flexDirection: "row", gap: 8 },
  dayCell: {
    flex: 1,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    gap: 2,
  },
  dayCellLabel: { fontSize: 15 },
  dayCellSub: { fontSize: 9 },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  catText: { fontSize: 13 },

  // Delete dialog
  deleteOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)", alignItems: "center", justifyContent: "center", padding: 28 },
  deleteDialog: { width: "100%", maxWidth: 360, padding: 24, gap: 14, borderWidth: 1, alignItems: "center" },
  deleteIconWrap: { width: 60, height: 60, alignItems: "center", justifyContent: "center" },
  deleteTitle: { fontSize: 18 },
  deleteBody: { fontSize: 14, lineHeight: 22, textAlign: "center" },
  deleteBtns: { flexDirection: "row", gap: 10, width: "100%", marginTop: 4 },
  deleteBtn: { flex: 1, height: 48, alignItems: "center", justifyContent: "center" },
  deleteBtnText: { fontSize: 15 },
});

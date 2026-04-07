import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SportArchetype, useApp } from "@/context/AppContext";
import { SPORT_ARCHETYPES } from "@/data/habitTemplates";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 48;

function SportIcon({ name, color, size = 36 }: { name: string; color: string; size?: number }) {
  const ionicsNames: Record<string, string> = {
    footsteps: "footsteps",
    basketball: "basketball",
    water: "water",
    shield: "shield",
    bicycle: "bicycle",
    football: "american-football",
  };

  const mciNames: Record<string, string> = {
    barbell: "barbell",
    fitness: "run-fast",
  };

  if (mciNames[name]) {
    return <MaterialCommunityIcons name={mciNames[name] as any} size={size} color={color} />;
  }
  return <Ionicons name={(ionicsNames[name] || "flash") as any} size={size} color={color} />;
}

export default function SportSelectionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { updateAvatarField } = useApp();
  const [selected, setSelected] = useState<SportArchetype | null>(null);

  const handleSelect = (id: SportArchetype) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected(id);
  };

  const handleNext = () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateAvatarField("archetype", selected);
    router.push("/onboarding/avatar");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navyDeep }]}>
      <View style={[styles.header, { paddingTop: topPad + 20 }]}>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((step) => (
            <View
              key={step}
              style={[
                styles.stepDot,
                {
                  backgroundColor: step === 1 ? colors.orange : "rgba(255,255,255,0.2)",
                  width: step === 1 ? 24 : 8,
                  borderRadius: 4,
                },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.title, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
          Who do you train like?
        </Text>
        <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.55)", fontFamily: "Inter_400Regular" }]}>
          Your sport shapes your avatar, habits, and everything in Momentum
        </Text>
      </View>

      <FlatList
        data={SPORT_ARCHETYPES}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 100 }]}
        renderItem={({ item }) => {
          const isSelected = selected === item.id;
          return (
            <Pressable
              onPress={() => handleSelect(item.id as SportArchetype)}
              style={[
                styles.card,
                {
                  backgroundColor: isSelected ? item.color + "20" : "rgba(255,255,255,0.06)",
                  borderColor: isSelected ? item.color : "rgba(255,255,255,0.1)",
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={[styles.cardIcon, { backgroundColor: item.color + "25", borderRadius: 14 }]}>
                <SportIcon name={item.icon} color={isSelected ? item.color : "rgba(255,255,255,0.6)"} />
              </View>
              <View style={styles.cardText}>
                <Text style={[styles.cardName, { color: isSelected ? "#fff" : "rgba(255,255,255,0.85)", fontFamily: "Inter_600SemiBold" }]}>
                  {item.name}
                </Text>
                <Text style={[styles.cardDesc, { color: "rgba(255,255,255,0.45)", fontFamily: "Inter_400Regular" }]}>
                  {item.description}
                </Text>
                <Text style={[styles.cardAthlete, { color: isSelected ? item.color : "rgba(255,255,255,0.35)", fontFamily: "Inter_500Medium" }]}>
                  {item.athlete}
                </Text>
              </View>
              {isSelected && (
                <View style={[styles.checkMark, { backgroundColor: item.color, borderRadius: 12 }]}>
                  <Ionicons name="checkmark" size={16} color="#fff" />
                </View>
              )}
            </Pressable>
          );
        }}
      />

      <View style={[styles.footer, { paddingBottom: bottomPad + 16, backgroundColor: colors.navyDeep }]}>
        <TouchableOpacity
          style={[
            styles.nextBtn,
            {
              backgroundColor: selected ? colors.orange : "rgba(255,255,255,0.1)",
              borderRadius: colors.radius,
            },
          ]}
          onPress={handleNext}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={[styles.nextBtnText, { fontFamily: "Inter_700Bold", color: selected ? "#fff" : "rgba(255,255,255,0.3)" }]}>
            Build Your Avatar
          </Text>
          <Ionicons name="arrow-forward" size={20} color={selected ? "#fff" : "rgba(255,255,255,0.3)"} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 20, gap: 14 },
  stepIndicator: { flexDirection: "row", gap: 6, alignItems: "center" },
  stepDot: { height: 8 },
  title: { fontSize: 28, lineHeight: 36 },
  subtitle: { fontSize: 15, lineHeight: 22 },
  list: { paddingHorizontal: 24, gap: 10 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1.5,
    gap: 14,
  },
  cardIcon: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: { flex: 1, gap: 2 },
  cardName: { fontSize: 17 },
  cardDesc: { fontSize: 13 },
  cardAthlete: { fontSize: 12, marginTop: 2 },
  checkMark: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  nextBtn: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnText: { fontSize: 17 },
});

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AvatarDisplay, EYE_COLORS_LIST, FACIAL_HAIR_NAMES, GEAR_COLORS_LIST, HAIR_COLORS_LIST, SKIN_TONES_LIST } from "@/components/AvatarDisplay";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type TabKey = "body" | "face" | "hair" | "skin" | "gear";
const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "body", label: "Body", icon: "body" },
  { key: "face", label: "Face", icon: "happy" },
  { key: "hair", label: "Hair", icon: "cut" },
  { key: "skin", label: "Skin", icon: "hand-left" },
  { key: "gear", label: "Gear", icon: "shirt" },
];

function ColorSwatch({ color, selected, onPress }: { color: string; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.swatch,
        {
          backgroundColor: color,
          borderWidth: selected ? 3 : 1,
          borderColor: selected ? colors.gold : "rgba(255,255,255,0.2)",
          borderRadius: 20,
          transform: [{ scale: selected ? 1.15 : 1 }],
        },
      ]}
    />
  );
}

function SliderRow({ label, value, onDecrease, onIncrease }: {
  label: string;
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <View style={styles.sliderRow}>
      <Text style={[styles.sliderLabel, { color: "rgba(255,255,255,0.6)" }]}>{label}</Text>
      <View style={styles.sliderControls}>
        <Pressable onPress={onDecrease} style={styles.sliderBtn}>
          <Ionicons name="remove" size={18} color="rgba(255,255,255,0.7)" />
        </Pressable>
        <Text style={[styles.sliderValue, { color: "#fff" }]}>{value}</Text>
        <Pressable onPress={onIncrease} style={styles.sliderBtn}>
          <Ionicons name="add" size={18} color="rgba(255,255,255,0.7)" />
        </Pressable>
      </View>
    </View>
  );
}

export default function AvatarBuilderScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { avatar, updateAvatarField, setAvatar } = useApp();
  const [activeTab, setActiveTab] = useState<TabKey>("body");
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const defaultAvatarSeed = {
    height: 0.5,
    build: "athletic" as const,
    gender: "masculine" as const,
    faceShape: 0,
    eyeShape: 0,
    eyeColor: "#4A7AB5",
    eyebrowStyle: 0,
    hairStyle: 1,
    hairColor: "#2C1810",
    facialHair: 0,
    skinTone: "#C68642",
    expression: "focused" as const,
    archetype: "runner" as const,
    gearColor: "#FF6B00",
    level: 1,
    xp: 0,
    state: "training" as const,
  };

  // If avatar hasn't been initialized yet (skipped sport step), seed it now
  useEffect(() => {
    if (!avatar) setAvatar(defaultAvatarSeed);
  }, []);

  const currentAvatar = avatar ?? defaultAvatarSeed;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gs) => {
      rotateAnim.setValue(gs.dx * 0.5);
    },
    onPanResponderRelease: () => {
      Animated.spring(rotateAnim, { toValue: 0, useNativeDriver: true }).start();
    },
  });

  const rotateInterp = rotateAnim.interpolate({
    inputRange: [-100, 100],
    outputRange: ["-15deg", "15deg"],
  });

  const BUILDS = ["lean", "athletic", "stocky", "broad"] as const;
  const GENDERS = ["masculine", "feminine", "neutral"] as const;
  const EXPRESSIONS = ["focused", "competitive", "calm", "intense"] as const;
  const HAIR_STYLES = ["Buzz", "Short", "Medium", "Long", "Curly", "Braids", "Mohawk", "Shaved"];

  const handleRandomize = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const isMasc = currentAvatar.gender !== "feminine";
    setAvatar({
      ...currentAvatar,
      build: BUILDS[Math.floor(Math.random() * BUILDS.length)],
      skinTone: SKIN_TONES_LIST[Math.floor(Math.random() * SKIN_TONES_LIST.length)],
      eyeColor: EYE_COLORS_LIST[Math.floor(Math.random() * EYE_COLORS_LIST.length)],
      hairColor: HAIR_COLORS_LIST[Math.floor(Math.random() * HAIR_COLORS_LIST.length)],
      hairStyle: Math.floor(Math.random() * 8),
      facialHair: isMasc ? Math.floor(Math.random() * FACIAL_HAIR_NAMES.length) : 0,
      gearColor: GEAR_COLORS_LIST[Math.floor(Math.random() * GEAR_COLORS_LIST.length)],
      state: "training",
    });
  };

  const handleDone = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push("/onboarding/habits");
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "body":
        return (
          <View style={styles.tabContent}>
            <SliderRow
              label="Build"
              value={BUILDS.indexOf(currentAvatar.build as typeof BUILDS[number]) >= 0 ? currentAvatar.build : "athletic"}
              onDecrease={() => {
                const idx = BUILDS.indexOf(currentAvatar.build as typeof BUILDS[number]);
                if (idx > 0) updateAvatarField("build", BUILDS[idx - 1]);
              }}
              onIncrease={() => {
                const idx = BUILDS.indexOf(currentAvatar.build as typeof BUILDS[number]);
                if (idx < BUILDS.length - 1) updateAvatarField("build", BUILDS[idx + 1]);
              }}
            />
            <SliderRow
              label="Gender"
              value={currentAvatar.gender}
              onDecrease={() => {
                const idx = GENDERS.indexOf(currentAvatar.gender as typeof GENDERS[number]);
                if (idx > 0) updateAvatarField("gender", GENDERS[idx - 1]);
              }}
              onIncrease={() => {
                const idx = GENDERS.indexOf(currentAvatar.gender as typeof GENDERS[number]);
                if (idx < GENDERS.length - 1) updateAvatarField("gender", GENDERS[idx + 1]);
              }}
            />
          </View>
        );
      case "face":
        return (
          <View style={styles.tabContent}>
            <Text style={[styles.sectionLabel, { color: "rgba(255,255,255,0.5)" }]}>Eye Color</Text>
            <View style={styles.swatchRow}>
              {EYE_COLORS_LIST.map((c) => (
                <ColorSwatch
                  key={c}
                  color={c}
                  selected={currentAvatar.eyeColor === c}
                  onPress={() => { updateAvatarField("eyeColor", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
            {currentAvatar.gender !== "feminine" && (
              <SliderRow
                label="Facial Hair"
                value={FACIAL_HAIR_NAMES[currentAvatar.facialHair ?? 0]}
                onDecrease={() => {
                  const cur = currentAvatar.facialHair ?? 0;
                  if (cur > 0) { updateAvatarField("facialHair", cur - 1); Haptics.selectionAsync(); }
                }}
                onIncrease={() => {
                  const cur = currentAvatar.facialHair ?? 0;
                  if (cur < FACIAL_HAIR_NAMES.length - 1) { updateAvatarField("facialHair", cur + 1); Haptics.selectionAsync(); }
                }}
              />
            )}
          </View>
        );
      case "hair":
        return (
          <View style={styles.tabContent}>
            <SliderRow
              label="Style"
              value={HAIR_STYLES[currentAvatar.hairStyle] || "Short"}
              onDecrease={() => {
                if (currentAvatar.hairStyle > 0) updateAvatarField("hairStyle", currentAvatar.hairStyle - 1);
              }}
              onIncrease={() => {
                if (currentAvatar.hairStyle < HAIR_STYLES.length - 1) updateAvatarField("hairStyle", currentAvatar.hairStyle + 1);
              }}
            />
            <Text style={[styles.sectionLabel, { color: "rgba(255,255,255,0.5)" }]}>Color</Text>
            <View style={styles.swatchRow}>
              {HAIR_COLORS_LIST.map((c) => (
                <ColorSwatch
                  key={c}
                  color={c}
                  selected={currentAvatar.hairColor === c}
                  onPress={() => { updateAvatarField("hairColor", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
          </View>
        );
      case "skin":
        return (
          <View style={styles.tabContent}>
            <Text style={[styles.sectionLabel, { color: "rgba(255,255,255,0.5)" }]}>Skin Tone</Text>
            <View style={styles.swatchRow}>
              {SKIN_TONES_LIST.map((c) => (
                <ColorSwatch
                  key={c}
                  color={c}
                  selected={currentAvatar.skinTone === c}
                  onPress={() => { updateAvatarField("skinTone", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
          </View>
        );
      case "gear":
        return (
          <View style={styles.tabContent}>
            <Text style={[styles.sectionLabel, { color: "rgba(255,255,255,0.5)" }]}>Primary Color</Text>
            <View style={styles.swatchRow}>
              {GEAR_COLORS_LIST.map((c) => (
                <ColorSwatch
                  key={c}
                  color={c}
                  selected={currentAvatar.gearColor === c}
                  onPress={() => { updateAvatarField("gearColor", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
          </View>
        );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navyDeep }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((step) => (
            <View key={step} style={[styles.stepDot, { backgroundColor: step === 2 ? colors.orange : step < 2 ? colors.orange + "60" : "rgba(255,255,255,0.2)", width: step === 2 ? 24 : 8, borderRadius: 4 }]} />
          ))}
        </View>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Build Your Avatar</Text>
            <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>Drag to rotate — tap categories to customize</Text>
          </View>
          <TouchableOpacity onPress={handleRandomize} style={[styles.randomBtn, { borderColor: "rgba(255,255,255,0.2)", borderRadius: colors.radius }]}>
            <Ionicons name="shuffle" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>
      </View>

      <Animated.View
        style={[styles.avatarStage, { transform: [{ rotateY: rotateInterp }] }]}
        {...panResponder.panHandlers}
      >
        <View style={[styles.avatarPlatform, { backgroundColor: "rgba(255,107,0,0.08)", borderRadius: 100, borderColor: "rgba(255,107,0,0.15)" }]} />
        <AvatarDisplay avatar={{ ...currentAvatar, state: "training" }} size="medium" animated />
        <Text style={[styles.dragHint, { color: "rgba(255,255,255,0.3)", fontFamily: "Inter_400Regular" }]}>Drag to rotate</Text>
      </Animated.View>

      <View style={[styles.tabs, { borderTopColor: "rgba(255,255,255,0.08)", borderBottomColor: "rgba(255,255,255,0.08)" }]}>
        {TABS.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => { setActiveTab(tab.key); Haptics.selectionAsync(); }}
            style={[styles.tab, activeTab === tab.key && { borderBottomColor: colors.orange, borderBottomWidth: 2 }]}
          >
            <Ionicons name={tab.icon as any} size={20} color={activeTab === tab.key ? colors.orange : "rgba(255,255,255,0.4)"} />
            <Text style={[styles.tabLabel, { color: activeTab === tab.key ? colors.orange : "rgba(255,255,255,0.4)", fontFamily: activeTab === tab.key ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView style={styles.customizeArea} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}
          onPress={handleDone}
          activeOpacity={0.85}
        >
          <Text style={[styles.nextBtnText, { fontFamily: "Inter_700Bold" }]}>Looks Good</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 8, gap: 12 },
  stepIndicator: { flexDirection: "row", gap: 6, alignItems: "center" },
  stepDot: { height: 8 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  title: { fontSize: 22 },
  subtitle: { fontSize: 13 },
  randomBtn: { borderWidth: 1, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  avatarStage: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    position: "relative",
  },
  avatarPlatform: {
    position: "absolute",
    bottom: 24,
    width: 160,
    height: 24,
    borderWidth: 1,
  },
  dragHint: { fontSize: 11, marginTop: 8 },
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 2,
  },
  tabLabel: { fontSize: 11 },
  customizeArea: { flex: 1 },
  tabContent: { padding: 20, gap: 16 },
  sliderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sliderLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  sliderControls: { flexDirection: "row", alignItems: "center", gap: 16 },
  sliderBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 18 },
  sliderValue: { fontSize: 14, minWidth: 80, textAlign: "center", fontFamily: "Inter_500Medium" },
  sectionLabel: { fontSize: 12, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 1 },
  swatchRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  swatch: { width: 44, height: 44 },
  footer: { paddingHorizontal: 24, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)" },
  nextBtn: { height: 56, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  nextBtnText: { color: "#fff", fontSize: 17 },
});

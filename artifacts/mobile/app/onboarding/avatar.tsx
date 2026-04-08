/**
 * Avatar Builder — preset-driven customization.
 * All selections are indices into preset arrays defined in data/avatarConfig.ts.
 * No freeform geometry is generated here.
 */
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

import { AvatarDisplay, EYE_COLORS_LIST, GEAR_COLORS_LIST, HAIR_COLORS_LIST, SKIN_TONES_LIST } from "@/components/AvatarDisplay";
import { useApp } from "@/context/AppContext";
import {
  BACKGROUND_PRESETS,
  BODY_PRESETS,
  DEFAULT_AVATAR_CONFIG,
  EYE_PRESETS,
  EYEBROW_PRESETS,
  FACIAL_HAIR_PRESETS,
  HAIR_PRESETS,
  HEAD_PRESETS,
  MOUTH_PRESETS,
  NOSE_PRESETS,
  OUTFIT_PRESETS,
  SKIN_TONES_LIST as SKIN_LIST,
  EYE_COLORS_LIST as EYE_LIST,
  HAIR_COLORS_LIST as HAIR_LIST,
  GEAR_COLORS_LIST as GEAR_LIST,
} from "@/data/avatarConfig";
import { useColors } from "@/hooks/useColors";

type TabKey = "body" | "head" | "face" | "hair" | "gear" | "background";

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "body", label: "Body",  icon: "body"      },
  { key: "head", label: "Head",  icon: "ellipse"   },
  { key: "face", label: "Face",  icon: "happy"     },
  { key: "hair", label: "Hair",  icon: "cut"       },
  { key: "gear",       label: "Gear",  icon: "shirt"          },
  { key: "background", label: "Bg",    icon: "image-outline"  },
];

// ─── Shared UI components ─────────────────────────────────────────────────────

function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={styles.sectionLabel}>{children}</Text>
  );
}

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
          borderColor: selected ? colors.gold : "rgba(255,255,255,0.18)",
          transform: [{ scale: selected ? 1.14 : 1 }],
        },
      ]}
    />
  );
}

/** Horizontal row of named preset chips. Selected chip is highlighted. */
function PresetRow({ label, items, selected, onSelect }: {
  label?: string;
  items: { id: number; name: string }[];
  selected: number;
  onSelect: (id: number) => void;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 8 }}>
      {label && <SectionLabel>{label}</SectionLabel>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", gap: 8, paddingBottom: 4 }}>
          {items.map((item) => {
            const active = item.id === selected;
            return (
              <Pressable
                key={item.id}
                onPress={() => { onSelect(item.id); Haptics.selectionAsync(); }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? colors.orange : "rgba(255,255,255,0.07)",
                    borderColor: active ? colors.orange : "rgba(255,255,255,0.14)",
                  },
                ]}
              >
                <Text style={[styles.presetChipText, { color: active ? "#fff" : "rgba(255,255,255,0.6)" }]}>
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

/** 3-button gender switcher */
function GenderPicker({ value, onChange }: {
  value: "masculine" | "feminine" | "neutral";
  onChange: (g: "masculine" | "feminine" | "neutral") => void;
}) {
  const colors = useColors();
  const OPTIONS: { key: "masculine" | "feminine" | "neutral"; icon: string; label: string }[] = [
    { key: "masculine", icon: "male",   label: "Male"    },
    { key: "feminine",  icon: "female", label: "Female"  },
    { key: "neutral",   icon: "person", label: "Neutral" },
  ];
  return (
    <View style={{ gap: 8 }}>
      <SectionLabel>Gender</SectionLabel>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {OPTIONS.map((opt) => {
          const active = value === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => { onChange(opt.key); Haptics.selectionAsync(); }}
              style={[
                styles.genderBtn,
                {
                  backgroundColor: active ? colors.orange : "rgba(255,255,255,0.07)",
                  borderColor: active ? colors.orange : "rgba(255,255,255,0.14)",
                },
              ]}
            >
              <Ionicons name={opt.icon as any} size={18} color={active ? "#fff" : "rgba(255,255,255,0.5)"} />
              <Text style={[styles.genderBtnText, { color: active ? "#fff" : "rgba(255,255,255,0.5)" }]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function AvatarBuilderScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb  = Platform.OS === "web";
  const topPad    = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { avatar, updateAvatarField, setAvatar, hasOnboarded } = useApp();
  const [activeTab, setActiveTab] = useState<TabKey>("body");
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Seed default on first visit
  useEffect(() => {
    if (!avatar) setAvatar(DEFAULT_AVATAR_CONFIG);
  }, []);

  const cur = avatar ?? DEFAULT_AVATAR_CONFIG;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gs) => { rotateAnim.setValue(gs.dx * 0.5); },
    onPanResponderRelease: () => {
      Animated.spring(rotateAnim, { toValue: 0, useNativeDriver: true }).start();
    },
  });

  const rotateInterp = rotateAnim.interpolate({ inputRange: [-100, 100], outputRange: ["-15deg", "15deg"] });

  const handleRandomize = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const isMasc = cur.gender !== "feminine";
    setAvatar({
      gender:       cur.gender,
      archetype:    cur.archetype,
      level:        cur.level,
      xp:           cur.xp,
      state:        cur.state,
      headPreset:   Math.floor(Math.random() * HEAD_PRESETS.length),
      bodyPreset:   Math.floor(Math.random() * BODY_PRESETS.length),
      hairPreset:   Math.floor(Math.random() * HAIR_PRESETS.length),
      eyePreset:    Math.floor(Math.random() * EYE_PRESETS.length),
      eyebrowPreset: Math.floor(Math.random() * EYEBROW_PRESETS.length),
      nosePreset:   Math.floor(Math.random() * NOSE_PRESETS.length),
      mouthPreset:  Math.floor(Math.random() * MOUTH_PRESETS.length),
      facialHair:   isMasc ? Math.floor(Math.random() * FACIAL_HAIR_PRESETS.length) : 0,
      outfitPreset: Math.floor(Math.random() * OUTFIT_PRESETS.length),
      background:   Math.floor(Math.random() * BACKGROUND_PRESETS.length),
      skinTone:  SKIN_LIST[Math.floor(Math.random() * SKIN_LIST.length)],
      eyeColor:  EYE_LIST[Math.floor(Math.random() * EYE_LIST.length)],
      hairColor: HAIR_LIST[Math.floor(Math.random() * HAIR_LIST.length)],
      gearColor: GEAR_LIST[Math.floor(Math.random() * GEAR_LIST.length)],
    });
  };

  const handleDone = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (hasOnboarded) {
      // Editing post-onboarding → just go back to profile
      router.back();
    } else {
      // First-time setup → continue to habit selection
      router.push("/onboarding/habits");
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {

      // ── Body ────────────────────────────────────────────────────────────────
      case "body":
        return (
          <View style={styles.tabContent}>
            <GenderPicker
              value={cur.gender}
              onChange={(g) => { updateAvatarField("gender", g); updateAvatarField("facialHair", 0); }}
            />
            <PresetRow
              label="Body Type"
              items={BODY_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.bodyPreset}
              onSelect={(id) => updateAvatarField("bodyPreset", id)}
            />
            <SectionLabel>Skin Tone</SectionLabel>
            <View style={styles.swatchRow}>
              {SKIN_LIST.map((c) => (
                <ColorSwatch key={c} color={c} selected={cur.skinTone === c}
                  onPress={() => { updateAvatarField("skinTone", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
          </View>
        );

      // ── Head ────────────────────────────────────────────────────────────────
      case "head":
        return (
          <View style={styles.tabContent}>
            <PresetRow
              label="Face Shape"
              items={HEAD_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.headPreset}
              onSelect={(id) => updateAvatarField("headPreset", id)}
            />
            <PresetRow
              label="Eyes"
              items={EYE_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.eyePreset}
              onSelect={(id) => updateAvatarField("eyePreset", id)}
            />
            <SectionLabel>Eye Color</SectionLabel>
            <View style={styles.swatchRow}>
              {EYE_LIST.map((c) => (
                <ColorSwatch key={c} color={c} selected={cur.eyeColor === c}
                  onPress={() => { updateAvatarField("eyeColor", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
            <PresetRow
              label="Eyebrows"
              items={EYEBROW_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.eyebrowPreset}
              onSelect={(id) => updateAvatarField("eyebrowPreset", id)}
            />
          </View>
        );

      // ── Face ────────────────────────────────────────────────────────────────
      case "face":
        return (
          <View style={styles.tabContent}>
            <PresetRow
              label="Nose"
              items={NOSE_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.nosePreset}
              onSelect={(id) => updateAvatarField("nosePreset", id)}
            />
            <PresetRow
              label="Mouth"
              items={MOUTH_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.mouthPreset}
              onSelect={(id) => updateAvatarField("mouthPreset", id)}
            />
            {cur.gender !== "feminine" && (
              <PresetRow
                label="Facial Hair"
                items={FACIAL_HAIR_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
                selected={cur.facialHair ?? 0}
                onSelect={(id) => updateAvatarField("facialHair", id)}
              />
            )}
          </View>
        );

      // ── Hair ────────────────────────────────────────────────────────────────
      case "hair":
        return (
          <View style={styles.tabContent}>
            <PresetRow
              label="Hair Style"
              items={HAIR_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.hairPreset}
              onSelect={(id) => updateAvatarField("hairPreset", id)}
            />
            <SectionLabel>Hair Color</SectionLabel>
            <View style={styles.swatchRow}>
              {HAIR_LIST.map((c) => (
                <ColorSwatch key={c} color={c} selected={cur.hairColor === c}
                  onPress={() => { updateAvatarField("hairColor", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
          </View>
        );

      // ── Gear ────────────────────────────────────────────────────────────────
      case "gear":
        return (
          <View style={styles.tabContent}>
            <PresetRow
              label="Outfit"
              items={OUTFIT_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.outfitPreset}
              onSelect={(id) => updateAvatarField("outfitPreset", id)}
            />
            <SectionLabel>Team Color</SectionLabel>
            <View style={styles.swatchRow}>
              {GEAR_LIST.map((c) => (
                <ColorSwatch key={c} color={c} selected={cur.gearColor === c}
                  onPress={() => { updateAvatarField("gearColor", c); Haptics.selectionAsync(); }}
                />
              ))}
            </View>
          </View>
        );

      // ── Background ──────────────────────────────────────────────────────────
      case "background":
        return (
          <View style={styles.tabContent}>
            <PresetRow
              label="Stage Background"
              items={BACKGROUND_PRESETS.map((p) => ({ id: p.id, name: p.name }))}
              selected={cur.background ?? 0}
              onSelect={(id) => { updateAvatarField("background", id); Haptics.selectionAsync(); }}
            />
          </View>
        );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navyDeep }]}>

      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((step) => (
            <View
              key={step}
              style={[styles.stepDot, {
                backgroundColor: step === 2 ? colors.orange : step < 2 ? colors.orange + "60" : "rgba(255,255,255,0.2)",
                width: step === 2 ? 24 : 8,
                borderRadius: 4,
              }]}
            />
          ))}
        </View>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Build Your Avatar</Text>
            <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>
              Tap a category, select a preset
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleRandomize}
            style={[styles.randomBtn, { borderColor: "rgba(255,255,255,0.2)", borderRadius: colors.radius }]}
          >
            <Ionicons name="shuffle" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Avatar preview ── */}
      <Animated.View
        style={[styles.avatarStage, { transform: [{ rotateY: rotateInterp }] }]}
        {...panResponder.panHandlers}
      >
        <View style={[styles.avatarPlatform, { backgroundColor: "rgba(255,107,0,0.08)", borderColor: "rgba(255,107,0,0.15)" }]} />
        <AvatarDisplay avatar={{ ...cur, state: "training" }} size="medium" animated />
        <Text style={[styles.dragHint, { color: "rgba(255,255,255,0.28)", fontFamily: "Inter_400Regular" }]}>
          Drag to rotate
        </Text>
      </Animated.View>

      {/* ── Category tabs ── */}
      <View style={[styles.tabs, { borderTopColor: "rgba(255,255,255,0.08)", borderBottomColor: "rgba(255,255,255,0.08)" }]}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => { setActiveTab(tab.key); Haptics.selectionAsync(); }}
              style={[styles.tab, active && { borderBottomColor: colors.orange, borderBottomWidth: 2 }]}
            >
              <Ionicons name={tab.icon as any} size={20} color={active ? colors.orange : "rgba(255,255,255,0.4)"} />
              <Text style={[styles.tabLabel, {
                color: active ? colors.orange : "rgba(255,255,255,0.4)",
                fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular",
              }]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ── Preset selector panel ── */}
      <ScrollView style={styles.customizeArea} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
      </ScrollView>

      {/* ── Footer ── */}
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
  avatarStage: { alignItems: "center", justifyContent: "center", paddingVertical: 16, position: "relative" },
  avatarPlatform: { position: "absolute", bottom: 20, width: 160, height: 24, borderRadius: 100, borderWidth: 1 },
  dragHint: { fontSize: 11, marginTop: 6 },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 10, gap: 2 },
  tabLabel: { fontSize: 11 },
  customizeArea: { flex: 1 },
  tabContent: { padding: 20, gap: 18 },
  sectionLabel: { fontSize: 11, color: "rgba(255,255,255,0.45)", fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 1.1 },
  swatchRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  swatch: { width: 42, height: 42, borderRadius: 21 },
  presetChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  presetChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  genderBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  genderBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  footer: { paddingHorizontal: 24, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)" },
  nextBtn: { height: 56, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  nextBtnText: { color: "#fff", fontSize: 17 },
});

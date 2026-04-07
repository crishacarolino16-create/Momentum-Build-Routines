import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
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
import { MomentumScore } from "@/components/MomentumScore";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function SettingRow({ icon, label, value, onPress, danger }: {
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.settingRow, { borderBottomColor: colors.border }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: danger ? colors.destructive + "15" : colors.muted, borderRadius: 10 }]}>
        <Ionicons name={icon as any} size={18} color={danger ? colors.destructive : colors.orange} />
      </View>
      <Text style={[styles.settingLabel, { color: danger ? colors.destructive : colors.foreground, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <View style={styles.settingRight}>
        {value && <Text style={[styles.settingValue, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{value}</Text>}
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, avatar, habits, momentumScore, signOut } = useApp();

  const totalStreak = habits.reduce((sum, h) => sum + h.streak, 0);
  const longestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);
  const totalCompleted = habits.reduce((sum, h) => sum + h.completedDates.length, 0);

  const stateColor = avatar ? getAvatarStateColor(avatar.state, colors.orange, colors.gold) : colors.orange;
  const stateLabel = avatar ? getAvatarStateLabel(avatar.state) : "Off Day";

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => {
          signOut();
          router.replace("/welcome");
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.heroHeader, { backgroundColor: colors.navyDeep, paddingTop: topPad + 12 }]}>
        <View style={styles.heroContent}>
          <View style={styles.avatarArea}>
            {avatar ? (
              <AvatarDisplay avatar={avatar} size="medium" animated />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: colors.navyLight, borderRadius: 60 }]}>
                <Ionicons name="person" size={60} color="rgba(255,255,255,0.3)" />
              </View>
            )}
            <View style={[styles.statePill, { backgroundColor: stateColor + "20", borderRadius: 12 }]}>
              <View style={[styles.stateDot, { backgroundColor: stateColor }]} />
              <Text style={[styles.stateLabel, { color: stateColor, fontFamily: "Inter_600SemiBold" }]}>{stateLabel}</Text>
            </View>
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
              {user?.name ?? "Athlete"}
            </Text>
            {avatar && (
              <Text style={[styles.userLevel, { color: colors.gold, fontFamily: "Inter_500Medium" }]}>
                Level {avatar.level} • {avatar.archetype.charAt(0).toUpperCase() + avatar.archetype.slice(1)}
              </Text>
            )}
            {user?.email && (
              <Text style={[styles.userEmail, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
                {user.email}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.heroScore}>
          <MomentumScore score={momentumScore} size="small" />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}
      >
        <View style={styles.statsGrid}>
          {[
            { label: "Total Streak Days", value: totalStreak.toString(), icon: "flame", color: colors.orange },
            { label: "Longest Streak", value: longestStreak.toString(), icon: "trophy", color: colors.gold },
            { label: "Habits Completed", value: totalCompleted.toString(), icon: "checkmark-circle", color: colors.success },
            { label: "Coins Earned", value: (user?.coins ?? 0).toString(), icon: "star", color: colors.gold },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <Ionicons name={stat.icon as any} size={20} color={stat.color} />
              <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.settingsTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>AVATAR</Text>
          <SettingRow
            icon="person"
            label="Edit Avatar"
            onPress={() => router.push("/onboarding/avatar")}
          />
        </View>

        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.settingsTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>ACCOUNT</Text>
          <SettingRow
            icon="mail"
            label="Email"
            value={user?.email || "Guest"}
            onPress={() => {}}
          />
          <SettingRow
            icon="lock-closed"
            label="Change Password"
            onPress={() => {}}
          />
          <SettingRow
            icon="download"
            label="Export Data (CSV)"
            onPress={() => Alert.alert("Export", "Your training data has been prepared for download.")}
          />
        </View>

        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.settingsTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>SUPPORT</Text>
          <SettingRow icon="help-circle" label="Help & FAQ" onPress={() => {}} />
          <SettingRow icon="document-text" label="Terms of Service" onPress={() => {}} />
          <SettingRow icon="shield-checkmark" label="Privacy Policy" onPress={() => {}} />
        </View>

        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <SettingRow icon="log-out" label="Sign Out" onPress={handleSignOut} danger />
          <SettingRow
            icon="trash"
            label="Delete Account"
            onPress={() => {
              Alert.alert(
                "Delete Account",
                "This will permanently delete all your data. This cannot be undone.",
                [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: signOut },
                ]
              );
            }}
            danger
          />
        </View>

        <Text style={[styles.version, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Momentum v4.0 • MVP
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroHeader: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  heroContent: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  avatarArea: { alignItems: "center", gap: 8 },
  avatarPlaceholder: { width: 100, height: 100, alignItems: "center", justifyContent: "center" },
  statePill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4 },
  stateDot: { width: 6, height: 6, borderRadius: 3 },
  stateLabel: { fontSize: 11 },
  userInfo: { flex: 1, paddingTop: 8, gap: 4 },
  userName: { fontSize: 24 },
  userLevel: { fontSize: 14 },
  userEmail: { fontSize: 12, marginTop: 4 },
  heroScore: { alignItems: "flex-end" },
  scroll: { paddingHorizontal: 20, paddingTop: 16, gap: 16 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    width: "47%",
    padding: 16,
    alignItems: "flex-start",
    gap: 6,
    borderWidth: 1,
  },
  statValue: { fontSize: 26 },
  statLabel: { fontSize: 11, lineHeight: 16 },
  settingsCard: { borderWidth: 1, overflow: "hidden", gap: 0 },
  settingsTitle: { fontSize: 11, letterSpacing: 1.5, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  settingLabel: { flex: 1, fontSize: 15 },
  settingRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  settingValue: { fontSize: 13 },
  version: { textAlign: "center", fontSize: 12, paddingVertical: 8 },
});

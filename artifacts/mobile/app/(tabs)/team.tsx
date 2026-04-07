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

import { GradientHeader } from "@/components/GradientHeader";
import { Team, TeamMember, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function generateCode() {
  return Math.random().toString(36).substr(2, 6).toUpperCase();
}

const MOCK_MEMBERS: TeamMember[] = [
  { id: "m1", name: "Alex R.", avatarState: "peak", score: 94, completedToday: true },
  { id: "m2", name: "Jordan K.", avatarState: "training", score: 78, completedToday: true },
  { id: "m3", name: "Sam T.", avatarState: "recovery", score: 55, completedToday: false },
  { id: "m4", name: "Morgan L.", avatarState: "offday", score: 22, completedToday: false },
];

function MemberCard({ member }: { member: TeamMember }) {
  const colors = useColors();
  const stateColors: Record<string, string> = {
    peak: colors.gold,
    training: colors.orange,
    recovery: colors.success,
    comeback: "#8B5CF6",
    offday: colors.mutedForeground,
  };
  const sc = stateColors[member.avatarState] ?? colors.mutedForeground;

  return (
    <View style={[styles.memberCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
      <View style={[styles.memberAvatar, { backgroundColor: sc + "20", borderRadius: 22 }]}>
        <Ionicons name="person" size={22} color={sc} />
      </View>
      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>{member.name}</Text>
        <Text style={[styles.memberScore, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Score: {member.score}</Text>
      </View>
      <View style={styles.memberRight}>
        {member.completedToday ? (
          <View style={[styles.doneBadge, { backgroundColor: colors.success + "20", borderRadius: 12 }]}>
            <Ionicons name="checkmark" size={14} color={colors.success} />
            <Text style={[styles.doneText, { color: colors.success, fontFamily: "Inter_500Medium" }]}>Done</Text>
          </View>
        ) : (
          <View style={[styles.doneBadge, { backgroundColor: colors.muted, borderRadius: 12 }]}>
            <Text style={[styles.doneText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Pending</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function TeamScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { team, setTeam, user } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamBio, setTeamBio] = useState("");
  const [joinCode, setJoinCode] = useState("");

  const handleCreate = () => {
    if (!teamName.trim()) return;
    const newTeam: Team = {
      id: generateId(),
      name: teamName.trim(),
      code: generateCode(),
      archetype: "runner",
      bio: teamBio.trim(),
      members: [
        {
          id: user?.id ?? generateId(),
          name: user?.name ?? "You",
          avatarState: "training",
          score: 70,
          completedToday: false,
        },
        ...MOCK_MEMBERS.slice(0, 2),
      ],
      sharedHabits: [],
    };
    setTeam(newTeam);
    setShowCreateModal(false);
    setTeamName("");
    setTeamBio("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleJoin = () => {
    if (joinCode.length !== 6) {
      Alert.alert("Invalid Code", "Please enter a 6-character team code");
      return;
    }
    const mockTeam: Team = {
      id: generateId(),
      name: "Training Squad",
      code: joinCode.toUpperCase(),
      archetype: "hybrid",
      bio: "We train hard, recover smart.",
      members: [
        {
          id: user?.id ?? generateId(),
          name: user?.name ?? "You",
          avatarState: "training",
          score: 70,
          completedToday: false,
        },
        ...MOCK_MEMBERS,
      ],
      sharedHabits: [],
    };
    setTeam(mockTeam);
    setShowJoinModal(false);
    setJoinCode("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleLeave = () => {
    Alert.alert("Leave Team", "Are you sure you want to leave this team?", [
      { text: "Cancel", style: "cancel" },
      { text: "Leave", style: "destructive", onPress: () => setTeam(null) },
    ]);
  };

  if (!team) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <GradientHeader title="Team" subtitle="Train with your crew" />
        <ScrollView contentContainerStyle={[styles.emptyScroll, { paddingBottom: bottomPad + 100 }]}>
          <View style={styles.emptyHero}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.orange + "15", borderRadius: 40 }]}>
              <Ionicons name="people" size={48} color={colors.orange} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Train with your crew
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Create or join a team to share accountability, assign routines, and track group progress together.
            </Text>
          </View>

          <View style={styles.benefitsList}>
            {[
              { icon: "trophy", text: "Track who's showing up every day" },
              { icon: "flash", text: "Earn bonus coins when your whole team completes" },
              { icon: "share-social", text: "Share a join code, QR code, or link" },
            ].map((b) => (
              <View key={b.text} style={[styles.benefit, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Ionicons name={b.icon as any} size={20} color={colors.orange} />
                <Text style={[styles.benefitText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>{b.text}</Text>
              </View>
            ))}
          </View>

          <View style={styles.ctaButtons}>
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
              onPress={() => setShowCreateModal(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={[styles.ctaBtnText, { fontFamily: "Inter_700Bold" }]}>Create a Team</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: "transparent", borderColor: colors.border, borderWidth: 1.5, borderRadius: colors.radius }]}
              onPress={() => setShowJoinModal(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="enter" size={20} color={colors.foreground} />
              <Text style={[styles.ctaBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>Join a Team</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCreateModal(false)}>
          <View style={[styles.modal, { backgroundColor: colors.navyDeep }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Create Team</Text>
              <TouchableOpacity onPress={handleCreate}>
                <Text style={[styles.addBtn, { color: teamName.trim() ? colors.orange : "rgba(255,255,255,0.3)", fontFamily: "Inter_600SemiBold" }]}>Create</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalContent}>
              <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Team Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_400Regular" }]}
                placeholder="e.g. Varsity Track Off-Season"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={teamName}
                onChangeText={setTeamName}
                autoFocus
              />
              <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Team Bio (optional)</Text>
              <TextInput
                style={[styles.input, styles.bioInput, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_400Regular" }]}
                placeholder="What's your team about?"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={teamBio}
                onChangeText={setTeamBio}
                multiline
              />
            </View>
          </View>
        </Modal>

        <Modal visible={showJoinModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowJoinModal(false)}>
          <View style={[styles.modal, { backgroundColor: colors.navyDeep }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowJoinModal(false)}>
                <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Join Team</Text>
              <TouchableOpacity onPress={handleJoin}>
                <Text style={[styles.addBtn, { color: joinCode.length === 6 ? colors.orange : "rgba(255,255,255,0.3)", fontFamily: "Inter_600SemiBold" }]}>Join</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalContent}>
              <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>6-Character Team Code</Text>
              <TextInput
                style={[styles.input, styles.codeInput, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_700Bold", letterSpacing: 8 }]}
                placeholder="ABC123"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={joinCode}
                onChangeText={(t) => setJoinCode(t.toUpperCase().slice(0, 6))}
                autoCapitalize="characters"
                maxLength={6}
                autoFocus
              />
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  const doneCount = team.members.filter((m) => m.completedToday).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GradientHeader
        title={team.name}
        subtitle={`${team.members.length} members`}
        right={
          <TouchableOpacity onPress={handleLeave}>
            <Ionicons name="exit-outline" size={22} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}
      >
        <View style={[styles.teamStatsCard, { backgroundColor: colors.navyDeep, borderRadius: colors.radius + 4 }]}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={[styles.statNum, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{doneCount}/{team.members.length}</Text>
              <Text style={[styles.statLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>Done Today</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: "rgba(255,255,255,0.1)" }]} />
            <View style={styles.stat}>
              <Text style={[styles.statNum, { color: colors.orange, fontFamily: "Inter_700Bold" }]}>
                {Math.round(team.members.reduce((s, m) => s + m.score, 0) / team.members.length)}
              </Text>
              <Text style={[styles.statLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>Avg Score</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: "rgba(255,255,255,0.1)" }]} />
            <View style={styles.stat}>
              <Text style={[styles.statNum, { color: "#fff", fontFamily: "Inter_700Bold" }]}>{team.code}</Text>
              <Text style={[styles.statLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>Join Code</Text>
            </View>
          </View>
          {team.bio ? (
            <Text style={[styles.teamBio, { color: "rgba(255,255,255,0.45)", fontFamily: "Inter_400Regular" }]}>{team.bio}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            MEMBERS — {doneCount} DONE TODAY
          </Text>
          <View style={styles.membersList}>
            {team.members.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyScroll: { paddingHorizontal: 24, gap: 24, paddingTop: 32 },
  emptyHero: { alignItems: "center", gap: 16 },
  emptyIcon: { width: 100, height: 100, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 26, textAlign: "center" },
  emptySubtitle: { fontSize: 15, textAlign: "center", lineHeight: 24 },
  benefitsList: { gap: 10 },
  benefit: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12, borderWidth: 1 },
  benefitText: { flex: 1, fontSize: 15 },
  ctaButtons: { gap: 12 },
  ctaBtn: { height: 56, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  ctaBtnText: { color: "#fff", fontSize: 17 },
  scroll: { paddingHorizontal: 20, paddingTop: 16, gap: 20 },
  teamStatsCard: { padding: 20, gap: 12 },
  statsRow: { flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  stat: { alignItems: "center", gap: 4 },
  statNum: { fontSize: 22 },
  statLabel: { fontSize: 11 },
  statDivider: { width: 1, height: 40 },
  teamBio: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 11, letterSpacing: 1.5 },
  membersList: { gap: 8 },
  memberCard: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, gap: 12 },
  memberAvatar: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  memberInfo: { flex: 1, gap: 2 },
  memberName: { fontSize: 15 },
  memberScore: { fontSize: 12 },
  memberRight: {},
  doneBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5 },
  doneText: { fontSize: 12 },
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
  bioInput: { height: 100, paddingTop: 14, textAlignVertical: "top" },
  codeInput: { textAlign: "center", fontSize: 24 },
});

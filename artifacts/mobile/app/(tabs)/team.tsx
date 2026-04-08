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

function generateId()   { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }
function generateCode() { return Math.random().toString(36).substr(2, 6).toUpperCase(); }

const LEAGUE_TEAMS = [
  { name: "Iron Giants",     score: 91, trend: "+3", members: 6  },
  { name: "Sprint Squad",    score: 87, trend: "+5", members: 4  },
  { name: "Peak Performers", score: 82, trend: "-2", members: 5  },
  { name: "Recovery Crew",   score: 74, trend: "+1", members: 3  },
  { name: "Off Season",      score: 61, trend: "-4", members: 7  },
];

const MOCK_MEMBERS: TeamMember[] = [
  { id: "m1", name: "Alex R.",   avatarState: "peak",     score: 94, completedToday: true  },
  { id: "m2", name: "Jordan K.", avatarState: "training", score: 78, completedToday: true  },
  { id: "m3", name: "Sam T.",    avatarState: "recovery", score: 55, completedToday: false },
  { id: "m4", name: "Morgan L.", avatarState: "offday",   score: 22, completedToday: false },
];

const STATE_COLORS: Record<string, string> = {
  peak:     "#FFB800",
  training: "#FF6B00",
  recovery: "#22C55E",
  comeback: "#8B5CF6",
  offday:   "#9CA3AF",
};

const STATE_LABELS: Record<string, string> = {
  peak:     "Peak Form",
  training: "Training",
  recovery: "Recovery",
  comeback: "Comeback",
  offday:   "Off Day",
};

const MOCK_HABITS = ["Morning Run", "Lift Session", "Cold Shower", "Protein Goal", "Sleep 8h", "Stretch"];

// ─── Member Detail Modal ──────────────────────────────────────────────────────

function MemberDetailModal({ member, onClose, rank }: { member: TeamMember; onClose: () => void; rank: number }) {
  const colors = useColors();
  const sc = STATE_COLORS[member.avatarState] ?? colors.mutedForeground;
  const rankLabels = ["Gold", "Silver", "Bronze"];
  const rankLabel  = rankLabels[rank - 1] ?? `#${rank}`;

  // Mock per-member habits for the modal
  const mockDone = MOCK_HABITS.slice(0, Math.round((member.score / 100) * MOCK_HABITS.length));

  return (
    <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose} visible>
      <View style={[styles.detailModal, { backgroundColor: colors.navyDeep }]}>
        {/* Header */}
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
          <Text style={[styles.detailName, { color: "#fff", fontFamily: "Inter_700Bold" }]}>{member.name}</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.detailContent}>
          {/* Avatar circle + state */}
          <View style={styles.detailHero}>
            <View style={[styles.detailAvatarCircle, { backgroundColor: sc + "20", borderColor: sc + "50" }]}>
              <Ionicons name="person" size={48} color={sc} />
            </View>
            <Text style={[styles.detailState, { color: sc, fontFamily: "Inter_600SemiBold" }]}>
              {STATE_LABELS[member.avatarState] ?? "Active"}
            </Text>
          </View>

          {/* Stat cards */}
          <View style={styles.detailStats}>
            {[
              { label: "Score",        value: member.score.toString(), color: sc               },
              { label: "Rank",         value: rankLabel,               color: colors.gold      },
              { label: "Today",        value: member.completedToday ? "Done" : "Pending", color: member.completedToday ? colors.success : colors.mutedForeground },
            ].map((s) => (
              <View key={s.label} style={[styles.detailStatCard, { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.1)", borderRadius: colors.radius }]}>
                <Text style={[styles.detailStatVal, { color: s.color, fontFamily: "Inter_700Bold" }]}>{s.value}</Text>
                <Text style={[styles.detailStatLabel, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Score bar */}
          <View style={styles.detailBarRow}>
            <Text style={[styles.detailBarLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>
              Momentum Score
            </Text>
            <View style={[styles.detailBarBg, { backgroundColor: "rgba(255,255,255,0.08)" }]}>
              <View style={[styles.detailBarFill, { width: `${member.score}%` as any, backgroundColor: sc }]} />
            </View>
            <Text style={[styles.detailBarPct, { color: sc, fontFamily: "Inter_700Bold" }]}>{member.score}/100</Text>
          </View>

          {/* Today's habits */}
          <Text style={[styles.detailSectionTitle, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>
            TODAY'S HABITS
          </Text>
          {MOCK_HABITS.map((h) => {
            const done = mockDone.includes(h);
            return (
              <View
                key={h}
                style={[styles.detailHabitRow, { borderBottomColor: "rgba(255,255,255,0.06)" }]}
              >
                <Ionicons
                  name={done ? "checkmark-circle" : "ellipse-outline"}
                  size={18}
                  color={done ? colors.success : "rgba(255,255,255,0.25)"}
                />
                <Text style={[styles.detailHabitName, {
                  color: done ? "#fff" : "rgba(255,255,255,0.35)",
                  fontFamily: done ? "Inter_500Medium" : "Inter_400Regular",
                }]}>
                  {h}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Member Leaderboard Row ───────────────────────────────────────────────────

function MemberRow({ member, rank, onPress }: { member: TeamMember; rank: number; onPress: () => void }) {
  const colors = useColors();
  const sc = STATE_COLORS[member.avatarState] ?? colors.mutedForeground;
  const rankColors = ["#FFB800", "#C0C0C0", "#CD7F32"];
  const rankColor  = rankColors[rank - 1] ?? colors.mutedForeground;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.memberRow, { borderBottomColor: colors.border, backgroundColor: pressed ? "rgba(255,255,255,0.03)" : "transparent" }]}>
      <Text style={[styles.rankNum, { color: rankColor, fontFamily: rank <= 3 ? "Inter_700Bold" : "Inter_500Medium" }]}>
        {rank}
      </Text>
      <View style={[styles.memberAvatar, { backgroundColor: sc + "20", borderRadius: 22 }]}>
        <Ionicons name="person" size={20} color={sc} />
      </View>
      <View style={styles.memberInfo}>
        <View style={styles.memberNameRow}>
          <Text style={[styles.memberName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            {member.name}
          </Text>
          <View style={[styles.donePill, {
            backgroundColor: member.completedToday ? colors.success + "20" : colors.muted,
          }]}>
            {member.completedToday && <Ionicons name="checkmark" size={10} color={colors.success} />}
            <Text style={[styles.donePillText, {
              color: member.completedToday ? colors.success : colors.mutedForeground,
              fontFamily: "Inter_500Medium",
            }]}>
              {member.completedToday ? "Done" : "Pending"}
            </Text>
          </View>
        </View>
        <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
          <View style={[styles.progressFill, { width: `${member.score}%` as any, backgroundColor: sc }]} />
        </View>
      </View>
      <Text style={[styles.memberScore, { color: sc, fontFamily: "Inter_700Bold" }]}>{member.score}</Text>
      <Ionicons name="chevron-forward" size={14} color={colors.mutedForeground} />
    </Pressable>
  );
}

// ─── Weekly Challenge ─────────────────────────────────────────────────────────

function WeeklyChallenge({ teamScore }: { teamScore: number }) {
  const colors = useColors();
  const goal = 80;
  const pct  = Math.min(100, Math.round((teamScore / goal) * 100));
  const days = ["M","T","W","T","F","S","S"];
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <View style={[styles.challengeCard, { backgroundColor: colors.navyDeep, borderRadius: colors.radius + 4 }]}>
      <View style={styles.challengeHeader}>
        <Ionicons name="trophy" size={20} color={colors.gold} />
        <Text style={[styles.challengeTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
          Weekly Team Challenge
        </Text>
        <View style={[styles.challengeBadge, { backgroundColor: colors.orange + "25" }]}>
          <Text style={[styles.challengeBadgeText, { color: colors.orange, fontFamily: "Inter_600SemiBold" }]}>
            {pct}% to goal
          </Text>
        </View>
      </View>
      <Text style={[styles.challengeDesc, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>
        Reach an average score of {goal} to unlock bonus coins for all members
      </Text>
      <View style={[styles.challengeBar, { backgroundColor: "rgba(255,255,255,0.08)" }]}>
        <View style={[styles.challengeBarFill, { width: `${pct}%` as any, backgroundColor: pct >= 100 ? colors.gold : colors.orange }]} />
      </View>
      <View style={styles.dayRow}>
        {days.map((d, i) => (
          <View key={i} style={styles.dayItem}>
            <View style={[styles.dayCircle, {
              backgroundColor: i < todayIdx ? colors.success : i === todayIdx ? colors.orange : "rgba(255,255,255,0.08)",
              borderWidth: i === todayIdx ? 2 : 0,
              borderColor: colors.orange,
            }]}>
              {i < todayIdx && <Ionicons name="checkmark" size={10} color="#fff" />}
            </View>
            <Text style={[styles.dayLabel, {
              color: i === todayIdx ? colors.orange : "rgba(255,255,255,0.3)",
              fontFamily: "Inter_500Medium",
            }]}>{d}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── League Leaderboard ───────────────────────────────────────────────────────

function LeagueLeaderboard({ myTeamName, myTeamScore }: { myTeamName: string; myTeamScore: number }) {
  const colors = useColors();
  const allTeams = [{ name: myTeamName, score: myTeamScore, isMe: true, members: 0 }, ...LEAGUE_TEAMS]
    .sort((a, b) => b.score - a.score);
  const maxScore = allTeams[0].score || 1;

  return (
    <View style={[styles.leagueCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
      <View style={styles.leagueHeader}>
        <Ionicons name="podium" size={18} color={colors.gold} />
        <Text style={[styles.leagueTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>Weekly League</Text>
        <Text style={[styles.leagueSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Resets Sunday</Text>
      </View>
      {allTeams.map((t, i) => {
        const rc  = ["#FFB800","#C0C0C0","#CD7F32"][i] ?? colors.mutedForeground;
        const barPct = Math.round((t.score / maxScore) * 100);
        return (
          <View key={t.name} style={[styles.leagueRow, {
            borderBottomColor: colors.border,
            backgroundColor: t.isMe ? colors.orange + "10" : "transparent",
          }]}>
            <Text style={[styles.leagueRank, { color: rc, fontFamily: "Inter_700Bold" }]}>{i + 1}</Text>
            <View style={styles.leagueTeamInfo}>
              <Text style={[styles.leagueTeamName, {
                color: t.isMe ? colors.orange : colors.foreground,
                fontFamily: t.isMe ? "Inter_700Bold" : "Inter_500Medium",
              }]}>
                {t.name}{t.isMe ? " (You)" : ""}
              </Text>
              <View style={[styles.leagueBg, { backgroundColor: colors.muted }]}>
                <View style={[styles.leagueFill, { width: `${barPct}%` as any, backgroundColor: t.isMe ? colors.orange : rc }]} />
              </View>
            </View>
            <Text style={[styles.leagueScore, { color: t.isMe ? colors.orange : colors.foreground, fontFamily: "Inter_700Bold" }]}>{t.score}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function TeamScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb  = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { team, setTeam, user, habits } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal,   setShowJoinModal]   = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamBio,  setTeamBio]  = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [selectedMember, setSelectedMember] = useState<{ member: TeamMember; rank: number } | null>(null);

  const handleCreate = () => {
    if (!teamName.trim()) return;
    const myScore = Math.min(100, habits.filter((h) => h.completedToday).length * 20 + 40);
    const newTeam: Team = {
      id: generateId(), name: teamName.trim(), code: generateCode(),
      archetype: "runner", bio: teamBio.trim(),
      members: [
        { id: user?.id ?? generateId(), name: user?.name ?? "You", avatarState: "training", score: myScore, completedToday: habits.some((h) => h.completedToday) },
        ...MOCK_MEMBERS.slice(0, 3),
      ],
      sharedHabits: [],
    };
    setTeam(newTeam);
    setShowCreateModal(false);
    setTeamName(""); setTeamBio("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleJoin = () => {
    if (joinCode.length !== 6) { Alert.alert("Invalid Code", "Enter a 6-character code"); return; }
    const myScore = Math.min(100, habits.filter((h) => h.completedToday).length * 20 + 40);
    const mockTeam: Team = {
      id: generateId(), name: "Training Squad", code: joinCode.toUpperCase(),
      archetype: "hybrid", bio: "We train hard, recover smart.",
      members: [
        { id: user?.id ?? generateId(), name: user?.name ?? "You", avatarState: "training", score: myScore, completedToday: habits.some((h) => h.completedToday) },
        ...MOCK_MEMBERS,
      ],
      sharedHabits: [],
    };
    setTeam(mockTeam);
    setShowJoinModal(false); setJoinCode("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleLeave = () => Alert.alert("Leave Team", "Sure?", [
    { text: "Cancel", style: "cancel" },
    { text: "Leave", style: "destructive", onPress: () => setTeam(null) },
  ]);

  // ── Empty state ─────────────────────────────────────────────────────────────

  if (!team) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <GradientHeader title="Team" subtitle="Train with your crew" />
        <ScrollView contentContainerStyle={[styles.emptyScroll, { paddingBottom: bottomPad + 100 }]}>
          <View style={styles.emptyHero}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.orange + "15", borderRadius: 50 }]}>
              <Ionicons name="people" size={52} color={colors.orange} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>Train with your crew</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Create or join a team. Compete on the weekly leaderboard, earn bonus coins, and keep each other accountable.
            </Text>
          </View>
          <View style={styles.benefitsList}>
            {[
              { icon: "podium",       text: "Compete in weekly team leagues" },
              { icon: "flame",        text: "Bonus coins when everyone completes" },
              { icon: "bar-chart",    text: "See every member's daily progress" },
              { icon: "trophy",       text: "Weekly challenge unlocks rewards" },
              { icon: "share-social", text: "Invite via 6-digit code" },
            ].map((b) => (
              <View key={b.text} style={[styles.benefit, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Ionicons name={b.icon as any} size={20} color={colors.orange} />
                <Text style={[styles.benefitText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>{b.text}</Text>
              </View>
            ))}
          </View>
          <View style={styles.ctaButtons}>
            <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]} onPress={() => setShowCreateModal(true)} activeOpacity={0.85}>
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={[styles.ctaBtnText, { fontFamily: "Inter_700Bold" }]}>Create a Team</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: "transparent", borderColor: colors.border, borderWidth: 1.5, borderRadius: colors.radius }]} onPress={() => setShowJoinModal(true)} activeOpacity={0.85}>
              <Ionicons name="enter" size={20} color={colors.foreground} />
              <Text style={[styles.ctaBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>Join with Code</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Create modal */}
        <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCreateModal(false)}>
          <View style={[styles.modal, { backgroundColor: colors.navyDeep }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}><Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" /></TouchableOpacity>
              <Text style={[styles.modalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Create Team</Text>
              <TouchableOpacity onPress={handleCreate}><Text style={[styles.modalAction, { color: teamName.trim() ? colors.orange : "rgba(255,255,255,0.3)", fontFamily: "Inter_600SemiBold" }]}>Create</Text></TouchableOpacity>
            </View>
            <View style={styles.modalContent}>
              <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Team Name</Text>
              <TextInput style={[styles.input, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_400Regular" }]} placeholder="e.g. Varsity Track" placeholderTextColor="rgba(255,255,255,0.3)" value={teamName} onChangeText={setTeamName} autoFocus />
              <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>Bio (optional)</Text>
              <TextInput style={[styles.input, styles.bioInput, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_400Regular" }]} placeholder="What's your team about?" placeholderTextColor="rgba(255,255,255,0.3)" value={teamBio} onChangeText={setTeamBio} multiline />
            </View>
          </View>
        </Modal>

        {/* Join modal */}
        <Modal visible={showJoinModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowJoinModal(false)}>
          <View style={[styles.modal, { backgroundColor: colors.navyDeep }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowJoinModal(false)}><Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" /></TouchableOpacity>
              <Text style={[styles.modalTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>Join Team</Text>
              <TouchableOpacity onPress={handleJoin}><Text style={[styles.modalAction, { color: joinCode.length === 6 ? colors.orange : "rgba(255,255,255,0.3)", fontFamily: "Inter_600SemiBold" }]}>Join</Text></TouchableOpacity>
            </View>
            <View style={styles.modalContent}>
              <Text style={[styles.fieldLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>6-Character Code</Text>
              <TextInput style={[styles.input, styles.codeInput, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.1)", fontFamily: "Inter_700Bold", letterSpacing: 8 }]} placeholder="ABC123" placeholderTextColor="rgba(255,255,255,0.3)" value={joinCode} onChangeText={(t) => setJoinCode(t.toUpperCase().slice(0, 6))} autoCapitalize="characters" maxLength={6} autoFocus />
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ── Team Dashboard ───────────────────────────────────────────────────────────

  const sortedMembers = [...team.members].sort((a, b) => b.score - a.score);
  const teamScore = Math.round(team.members.reduce((s, m) => s + m.score, 0) / team.members.length);
  const doneCount = team.members.filter((m) => m.completedToday).length;
  const allDone   = doneCount === team.members.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GradientHeader
        title={team.name}
        subtitle={`${team.members.length} members · code ${team.code}`}
        right={<TouchableOpacity onPress={handleLeave}><Ionicons name="exit-outline" size={22} color="rgba(255,255,255,0.5)" /></TouchableOpacity>}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}>
        {/* Stat strip */}
        <View style={[styles.statStrip, { backgroundColor: colors.navyDeep, borderRadius: colors.radius + 2 }]}>
          {[
            { label: "Team Score", value: teamScore.toString(), color: colors.orange },
            { label: "Done Today",  value: `${doneCount}/${team.members.length}`, color: colors.success },
            { label: "Join Code",   value: team.code, color: colors.gold },
          ].map((s, i) => (
            <React.Fragment key={s.label}>
              {i > 0 && <View style={[styles.statDiv, { backgroundColor: "rgba(255,255,255,0.1)" }]} />}
              <View style={styles.statItem}>
                <Text style={[styles.statVal, { color: s.color, fontFamily: "Inter_700Bold" }]}>{s.value}</Text>
                <Text style={[styles.statLbl, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>{s.label}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        {allDone && (
          <View style={[styles.allDoneBanner, { backgroundColor: colors.success + "18", borderColor: colors.success + "40", borderRadius: colors.radius }]}>
            <Ionicons name="trophy" size={20} color={colors.success} />
            <Text style={[styles.allDoneText, { color: colors.success, fontFamily: "Inter_700Bold" }]}>
              Everyone's done today! +25 coins incoming.
            </Text>
          </View>
        )}

        <WeeklyChallenge teamScore={teamScore} />

        {/* Leaderboard */}
        <View style={[styles.leaderboard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.leaderTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            TODAY'S LEADERBOARD · Tap for details
          </Text>
          {sortedMembers.map((member, i) => (
            <MemberRow
              key={member.id}
              member={member}
              rank={i + 1}
              onPress={() => setSelectedMember({ member, rank: i + 1 })}
            />
          ))}
        </View>

        <LeagueLeaderboard myTeamName={team.name} myTeamScore={teamScore} />

        {team.bio ? (
          <Text style={[styles.teamBio, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            "{team.bio}"
          </Text>
        ) : null}
      </ScrollView>

      {selectedMember && (
        <MemberDetailModal
          member={selectedMember.member}
          rank={selectedMember.rank}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Empty
  emptyScroll: { paddingHorizontal: 24, gap: 24, paddingTop: 32 },
  emptyHero: { alignItems: "center", gap: 16 },
  emptyIcon: { width: 110, height: 110, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 26, textAlign: "center" },
  emptySub: { fontSize: 15, textAlign: "center", lineHeight: 24 },
  benefitsList: { gap: 10 },
  benefit: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12, borderWidth: 1 },
  benefitText: { flex: 1, fontSize: 14 },
  ctaButtons: { gap: 12 },
  ctaBtn: { height: 56, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  ctaBtnText: { color: "#fff", fontSize: 17 },

  // Dashboard
  scroll: { paddingHorizontal: 20, paddingTop: 16, gap: 16 },
  statStrip: { flexDirection: "row", padding: 18, justifyContent: "space-around" },
  statItem: { alignItems: "center", gap: 4 },
  statVal: { fontSize: 22 },
  statLbl: { fontSize: 11 },
  statDiv: { width: 1, alignSelf: "stretch" },
  allDoneBanner: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderWidth: 1 },
  allDoneText: { flex: 1, fontSize: 14 },

  // Challenge
  challengeCard: { padding: 18, gap: 12 },
  challengeHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  challengeTitle: { flex: 1, fontSize: 15 },
  challengeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  challengeBadgeText: { fontSize: 12 },
  challengeDesc: { fontSize: 12, lineHeight: 18 },
  challengeBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  challengeBarFill: { height: 6, borderRadius: 3 },
  dayRow: { flexDirection: "row", justifyContent: "space-between" },
  dayItem: { alignItems: "center", gap: 4 },
  dayCircle: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  dayLabel: { fontSize: 10 },

  // Leaderboard
  leaderboard: { borderWidth: 1, overflow: "hidden" },
  leaderTitle: { fontSize: 11, letterSpacing: 1.2, paddingHorizontal: 16, paddingVertical: 12 },
  memberRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  rankNum: { fontSize: 15, width: 22, textAlign: "center" },
  memberAvatar: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  memberInfo: { flex: 1, gap: 5 },
  memberNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  memberName: { fontSize: 14 },
  donePill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  donePillText: { fontSize: 10 },
  progressBg: { height: 4, borderRadius: 2, overflow: "hidden" },
  progressFill: { height: 4, borderRadius: 2 },
  memberScore: { fontSize: 16, width: 28, textAlign: "right" },

  // League
  leagueCard: { borderWidth: 1, overflow: "hidden" },
  leagueHeader: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14, paddingBottom: 8 },
  leagueTitle: { flex: 1, fontSize: 15 },
  leagueSub: { fontSize: 11 },
  leagueRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, gap: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  leagueRank: { fontSize: 14, width: 20, textAlign: "center" },
  leagueTeamInfo: { flex: 1, gap: 4 },
  leagueTeamName: { fontSize: 13 },
  leagueBg: { height: 4, borderRadius: 2, overflow: "hidden" },
  leagueFill: { height: 4, borderRadius: 2 },
  leagueScore: { fontSize: 14, width: 30, textAlign: "right" },
  teamBio: { textAlign: "center", fontSize: 13, fontStyle: "italic", lineHeight: 20 },

  // Member detail modal
  detailModal: { flex: 1 },
  detailHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)" },
  detailName: { fontSize: 18 },
  detailContent: { padding: 20, gap: 16 },
  detailHero: { alignItems: "center", gap: 12 },
  detailAvatarCircle: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  detailState: { fontSize: 14 },
  detailStats: { flexDirection: "row", gap: 10 },
  detailStatCard: { flex: 1, padding: 14, alignItems: "center", borderWidth: 1, gap: 4 },
  detailStatVal: { fontSize: 20 },
  detailStatLabel: { fontSize: 11 },
  detailBarRow: { gap: 8 },
  detailBarLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1 },
  detailBarBg: { height: 8, borderRadius: 4, overflow: "hidden" },
  detailBarFill: { height: 8, borderRadius: 4 },
  detailBarPct: { fontSize: 13, textAlign: "right" },
  detailSectionTitle: { fontSize: 11, textTransform: "uppercase", letterSpacing: 1.2 },
  detailHabitRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  detailHabitName: { flex: 1, fontSize: 14 },

  // Create/Join modals
  modal: { flex: 1 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)" },
  modalTitle: { fontSize: 17 },
  modalAction: { fontSize: 16 },
  modalContent: { padding: 20, gap: 16 },
  fieldLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1 },
  input: { height: 52, paddingHorizontal: 16, fontSize: 15, borderWidth: 1 },
  bioInput: { height: 100, paddingTop: 14, textAlignVertical: "top" },
  codeInput: { textAlign: "center", fontSize: 24 },
});

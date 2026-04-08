import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type SportArchetype =
  | "runner"
  | "lifter"
  | "hybrid"
  | "court"
  | "field"
  | "swimmer"
  | "combat"
  | "endurance";

export type AvatarState =
  | "peak"
  | "training"
  | "recovery"
  | "offday"
  | "comeback";

/**
 * Avatar — all customization is driven by selecting indices into preset arrays
 * defined in data/avatarConfig.ts. No freeform geometry is stored here.
 */
export interface Avatar {
  // Identity
  gender: "masculine" | "feminine" | "neutral";
  archetype: SportArchetype;

  // Preset indices (into HEAD_PRESETS, BODY_PRESETS, etc.)
  headPreset: number;    // 0-4
  bodyPreset: number;    // 0-2
  hairPreset: number;    // 0-9
  eyePreset: number;     // 0-3
  eyebrowPreset: number; // 0-3
  nosePreset: number;    // 0-2
  mouthPreset: number;   // 0-2
  facialHair: number;    // 0-4 (0 = none; masculine only)
  outfitPreset: number;  // 0-5
  background: number;    // 0-4 (stage background preset)

  // Colors (selected from palette lists in avatarConfig.ts)
  skinTone: string;
  eyeColor: string;
  hairColor: string;
  gearColor: string;

  // Progression (not visual — computed from habits)
  level: number;
  xp: number;
  state: AvatarState;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  frequency: "daily" | "weekly";
  scheduledDays?: number[]; // 0=Sun … 6=Sat; [] or undefined = every day
  reminderTime?: string;
  streak: number;
  completedToday: boolean;
  completedDates: string[];
  weight: number;
  category: string;
}

/** Returns true when this habit is scheduled for today. */
export function isScheduledToday(habit: Habit): boolean {
  if (habit.scheduledDays && habit.scheduledDays.length > 0) {
    return habit.scheduledDays.includes(new Date().getDay());
  }
  return habit.frequency === "daily";
}

/** Returns true when this habit was scheduled for the given Date. */
export function isScheduledForDate(habit: Habit, date: Date): boolean {
  if (habit.scheduledDays && habit.scheduledDays.length > 0) {
    return habit.scheduledDays.includes(date.getDay());
  }
  return habit.frequency === "daily";
}

export interface Routine {
  id: string;
  name: string;
  habits: string[];
  completedToday: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  avatarState: AvatarState;
  score: number;
  completedToday: boolean;
}

export interface Team {
  id: string;
  name: string;
  code: string;
  archetype: SportArchetype;
  bio: string;
  members: TeamMember[];
  sharedHabits: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  isGuest: boolean;
  onboardingComplete: boolean;
  coins: number;
  ownedItems: string[];
  equippedItems: string[];
}

interface AppContextValue {
  user: User | null;
  avatar: Avatar | null;
  habits: Habit[];
  routines: Routine[];
  team: Team | null;
  momentumScore: number;
  isLoading: boolean;
  hasOnboarded: boolean;

  setUser: (user: User | null) => void;
  setAvatar: (avatar: Avatar) => void;
  updateAvatarField: <K extends keyof Avatar>(key: K, value: Avatar[K]) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  completeHabit: (id: string) => void;
  uncompleteHabit: (id: string) => void;
  addRoutine: (routine: Routine) => void;
  setTeam: (team: Team | null) => void;
  setHasOnboarded: (val: boolean) => void;
  purchaseItem: (itemId: string, cost: number) => boolean;
  equipItem: (itemId: string, avatarChanges?: Partial<Avatar>) => void;
  awardCoins: (amount: number) => void;
  signOut: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const defaultAvatar: Avatar = {
  gender: "masculine",
  archetype: "runner",
  headPreset: 1,
  bodyPreset: 1,
  hairPreset: 1,
  eyePreset: 0,
  eyebrowPreset: 0,
  nosePreset: 1,
  mouthPreset: 1,
  facialHair: 0,
  outfitPreset: 0,
  background: 0,
  skinTone: "#C68642",
  eyeColor: "#4A7AB5",
  hairColor: "#2C1810",
  gearColor: "#FF6B00",
  level: 1,
  xp: 0,
  state: "offday",
};

const STORAGE_KEY = "momentum_app_data";

function computeMomentumScore(habits: Habit[]): number {
  if (habits.length === 0) return 0;

  const today = new Date().toDateString();
  const scheduled = habits.filter(isScheduledToday);
  const completed = scheduled.filter((h) => h.completedToday);

  const todayRate = scheduled.length > 0 ? completed.length / scheduled.length : 0;
  const todayScore = todayRate * 40;

  const allStreaks = habits.map((h) => h.streak);
  const avgStreak = allStreaks.reduce((a, b) => a + b, 0) / habits.length;
  const streakScore = Math.min(avgStreak / 30, 1) * 30;

  const weeklyCompletions = habits.map((h) => {
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toDateString();
    });
    const done = h.completedDates.filter((d) => last7.includes(d)).length;
    return done / 7;
  });
  const weeklyRate =
    weeklyCompletions.reduce((a, b) => a + b, 0) / habits.length;
  const weeklyScore = weeklyRate * 20;

  const xpScore = 10;

  return Math.round(Math.min(todayScore + streakScore + weeklyScore + xpScore, 100));
}

function computeAvatarState(score: number, streak: number): AvatarState {
  if (score >= 90 && streak >= 7) return "peak";
  if (score >= 70 && streak >= 3) return "training";
  if (score >= 50 || streak >= 1) return "recovery";
  if (streak === 0 && score > 0) return "comeback";
  return "offday";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [avatar, setAvatarState] = useState<Avatar | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [team, setTeamState] = useState<Team | null>(null);
  const [hasOnboarded, setHasOnboardedState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const momentumScore = computeMomentumScore(habits);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.user) setUserState(data.user);
        if (data.avatar) setAvatarState(data.avatar);
        if (data.habits) setHabits(data.habits);
        if (data.routines) setRoutines(data.routines);
        if (data.team) setTeamState(data.team);
        if (data.hasOnboarded) setHasOnboardedState(data.hasOnboarded);
      }
    } catch (e) {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = useCallback(
    async (updates: Partial<{
      user: User | null;
      avatar: Avatar | null;
      habits: Habit[];
      routines: Routine[];
      team: Team | null;
      hasOnboarded: boolean;
    }>) => {
      try {
        const current = {
          user,
          avatar,
          habits,
          routines,
          team,
          hasOnboarded,
          ...updates,
        };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      } catch (e) {
        // ignore
      }
    },
    [user, avatar, habits, routines, team, hasOnboarded]
  );

  const setUser = useCallback(
    (u: User | null) => {
      setUserState(u);
      saveData({ user: u });
    },
    [saveData]
  );

  const setAvatar = useCallback(
    (a: Avatar) => {
      setAvatarState(a);
      saveData({ avatar: a });
    },
    [saveData]
  );

  const updateAvatarField = useCallback(
    <K extends keyof Avatar>(key: K, value: Avatar[K]) => {
      setAvatarState((prev) => {
        const updated = prev ? { ...prev, [key]: value } : { ...defaultAvatar, [key]: value };
        saveData({ avatar: updated });
        return updated;
      });
    },
    [saveData]
  );

  const addHabit = useCallback(
    (h: Habit) => {
      setHabits((prev) => {
        const updated = [...prev, h];
        saveData({ habits: updated });
        return updated;
      });
    },
    [saveData]
  );

  const updateHabit = useCallback(
    (id: string, updates: Partial<Habit>) => {
      setHabits((prev) => {
        const updated = prev.map((h) => (h.id === id ? { ...h, ...updates } : h));
        saveData({ habits: updated });
        return updated;
      });
    },
    [saveData]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setHabits((prev) => {
        const updated = prev.filter((h) => h.id !== id);
        saveData({ habits: updated });
        return updated;
      });
    },
    [saveData]
  );

  const completeHabit = useCallback(
    (id: string) => {
      const today = new Date().toDateString();
      setHabits((prev) => {
        const updated = prev.map((h) => {
          if (h.id !== id || h.completedToday) return h;
          const newDates = [...h.completedDates, today];
          const newStreak = h.streak + 1;
          return {
            ...h,
            completedToday: true,
            completedDates: newDates,
            streak: newStreak,
          };
        });
        saveData({ habits: updated });
        return updated;
      });
      setUserState((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, coins: prev.coins + 10 };
        saveData({ user: updated });
        return updated;
      });
      setAvatarState((prev) => {
        if (!prev) return prev;
        const newXp = prev.xp + 15;
        const newLevel = Math.floor(newXp / 100) + 1;
        const score = computeMomentumScore(habits);
        const newState = computeAvatarState(score, prev.xp > 0 ? 3 : 0);
        const updated = { ...prev, xp: newXp, level: newLevel, state: newState };
        saveData({ avatar: updated });
        return updated;
      });
    },
    [habits, saveData]
  );

  const uncompleteHabit = useCallback(
    (id: string) => {
      const today = new Date().toDateString();
      setHabits((prev) => {
        const updated = prev.map((h) => {
          if (h.id !== id || !h.completedToday) return h;
          const newDates = h.completedDates.filter((d) => d !== today);
          const newStreak = Math.max(0, h.streak - 1);
          return { ...h, completedToday: false, completedDates: newDates, streak: newStreak };
        });
        saveData({ habits: updated });
        return updated;
      });
      // Deduct the coins awarded for this habit
      setUserState((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, coins: Math.max(0, prev.coins - 10) };
        saveData({ user: updated });
        return updated;
      });
      // Deduct XP
      setAvatarState((prev) => {
        if (!prev) return prev;
        const newXp = Math.max(0, prev.xp - 15);
        const newLevel = Math.floor(newXp / 100) + 1;
        const updated = { ...prev, xp: newXp, level: newLevel };
        saveData({ avatar: updated });
        return updated;
      });
    },
    [saveData]
  );

  const addRoutine = useCallback(
    (r: Routine) => {
      setRoutines((prev) => {
        const updated = [...prev, r];
        saveData({ routines: updated });
        return updated;
      });
    },
    [saveData]
  );

  const setTeam = useCallback(
    (t: Team | null) => {
      setTeamState(t);
      saveData({ team: t });
    },
    [saveData]
  );

  const setHasOnboarded = useCallback(
    (val: boolean) => {
      setHasOnboardedState(val);
      saveData({ hasOnboarded: val });
    },
    [saveData]
  );

  const purchaseItem = useCallback(
    (itemId: string, cost: number): boolean => {
      if (!user || user.coins < cost) return false;
      const updated = {
        ...user,
        coins: user.coins - cost,
        ownedItems: [...user.ownedItems, itemId],
      };
      setUserState(updated);
      saveData({ user: updated });
      return true;
    },
    [user, saveData]
  );

  const equipItem = useCallback(
    (itemId: string, avatarChanges?: Partial<Avatar>) => {
      if (!user) return;
      // Track which item is equipped (toggle off if already equipped)
      const alreadyEquipped = user.equippedItems.includes(itemId);
      const newEquipped = alreadyEquipped
        ? user.equippedItems.filter((id) => id !== itemId)
        : [...user.equippedItems, itemId];
      const updated = { ...user, equippedItems: newEquipped };
      setUserState(updated);
      saveData({ user: updated });
      // Apply avatar visual changes if provided
      if (avatarChanges && !alreadyEquipped) {
        setAvatarState((prev) => {
          if (!prev) return prev;
          const updatedAv = { ...prev, ...avatarChanges };
          saveData({ avatar: updatedAv });
          return updatedAv;
        });
      }
    },
    [user, saveData]
  );

  const awardCoins = useCallback(
    (amount: number) => {
      setUserState((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, coins: prev.coins + amount };
        saveData({ user: updated });
        return updated;
      });
    },
    [saveData]
  );

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUserState(null);
    setAvatarState(null);
    setHabits([]);
    setRoutines([]);
    setTeamState(null);
    setHasOnboardedState(false);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        avatar,
        habits,
        routines,
        team,
        momentumScore,
        isLoading,
        hasOnboarded,
        setUser,
        setAvatar,
        updateAvatarField,
        addHabit,
        updateHabit,
        deleteHabit,
        completeHabit,
        uncompleteHabit,
        addRoutine,
        setTeam,
        setHasOnboarded,
        purchaseItem,
        equipItem,
        awardCoins,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

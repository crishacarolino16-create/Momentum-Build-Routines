import { SportArchetype } from "@/context/AppContext";

export interface HabitTemplate {
  id: string;
  name: string;
  icon: string;
  category: string;
  frequency: "daily" | "weekly";
  weight: number;
}

export const HABIT_TEMPLATES: Record<SportArchetype, HabitTemplate[]> = {
  runner: [
    { id: "run_easy", name: "Easy Run", icon: "run", category: "Training", frequency: "daily", weight: 3 },
    { id: "run_stretch", name: "Post-Run Stretch", icon: "stretch", category: "Recovery", frequency: "daily", weight: 2 },
    { id: "run_water", name: "Drink 3L Water", icon: "water", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "run_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "run_mobility", name: "Hip Mobility Work", icon: "mobility", category: "Recovery", frequency: "daily", weight: 2 },
  ],
  lifter: [
    { id: "lift_session", name: "Lift Session", icon: "lift", category: "Training", frequency: "daily", weight: 3 },
    { id: "lift_nutrition", name: "Hit Protein Goal", icon: "nutrition", category: "Nutrition", frequency: "daily", weight: 3 },
    { id: "lift_water", name: "Drink 3L Water", icon: "water", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "lift_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "lift_mobility", name: "Mobility Work", icon: "mobility", category: "Recovery", frequency: "daily", weight: 2 },
  ],
  hybrid: [
    { id: "hybrid_cardio", name: "Cardio Session", icon: "cardio", category: "Training", frequency: "daily", weight: 3 },
    { id: "hybrid_lift", name: "Strength Work", icon: "lift", category: "Training", frequency: "daily", weight: 3 },
    { id: "hybrid_nutrition", name: "Hit Macros", icon: "nutrition", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "hybrid_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "hybrid_mobility", name: "Mobility Work", icon: "mobility", category: "Recovery", frequency: "daily", weight: 2 },
  ],
  court: [
    { id: "court_practice", name: "Skills Practice", icon: "cardio", category: "Training", frequency: "daily", weight: 3 },
    { id: "court_cardio", name: "Conditioning Run", icon: "run", category: "Training", frequency: "daily", weight: 2 },
    { id: "court_stretch", name: "Dynamic Stretch", icon: "stretch", category: "Recovery", frequency: "daily", weight: 2 },
    { id: "court_water", name: "Drink 3L Water", icon: "water", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "court_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
  ],
  field: [
    { id: "field_training", name: "Field Training", icon: "run", category: "Training", frequency: "daily", weight: 3 },
    { id: "field_lift", name: "Gym Session", icon: "lift", category: "Training", frequency: "daily", weight: 3 },
    { id: "field_nutrition", name: "Hit Protein Goal", icon: "nutrition", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "field_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "field_meditate", name: "Mental Prep", icon: "meditate", category: "Mental", frequency: "daily", weight: 2 },
  ],
  swimmer: [
    { id: "swim_session", name: "Pool Session", icon: "cardio", category: "Training", frequency: "daily", weight: 3 },
    { id: "swim_dryland", name: "Dryland Training", icon: "lift", category: "Training", frequency: "daily", weight: 2 },
    { id: "swim_nutrition", name: "Hit Macros", icon: "nutrition", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "swim_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "swim_stretch", name: "Shoulder Stretch", icon: "stretch", category: "Recovery", frequency: "daily", weight: 2 },
  ],
  combat: [
    { id: "combat_training", name: "Training Session", icon: "cardio", category: "Training", frequency: "daily", weight: 3 },
    { id: "combat_cardio", name: "Conditioning", icon: "run", category: "Training", frequency: "daily", weight: 2 },
    { id: "combat_nutrition", name: "Weight Management", icon: "nutrition", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "combat_sleep", name: "8 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "combat_meditate", name: "Mental Prep", icon: "meditate", category: "Mental", frequency: "daily", weight: 2 },
  ],
  endurance: [
    { id: "endurance_long", name: "Long Session", icon: "run", category: "Training", frequency: "daily", weight: 3 },
    { id: "endurance_nutrition", name: "Fuel Properly", icon: "nutrition", category: "Nutrition", frequency: "daily", weight: 3 },
    { id: "endurance_water", name: "Drink 4L Water", icon: "water", category: "Nutrition", frequency: "daily", weight: 2 },
    { id: "endurance_sleep", name: "9 Hours Sleep", icon: "sleep", category: "Recovery", frequency: "daily", weight: 3 },
    { id: "endurance_journal", name: "Training Log", icon: "journal", category: "Mental", frequency: "daily", weight: 1 },
  ],
};

export const SPORT_ARCHETYPES = [
  {
    id: "runner" as SportArchetype,
    name: "Runner",
    description: "Track, cross country, road",
    icon: "footsteps",
    athlete: "Train like Kipchoge",
    color: "#FF6B00",
  },
  {
    id: "lifter" as SportArchetype,
    name: "Lifter",
    description: "Powerlifting, weightlifting",
    icon: "barbell",
    athlete: "Train like Mat Fraser",
    color: "#EF4444",
  },
  {
    id: "hybrid" as SportArchetype,
    name: "Hybrid Athlete",
    description: "CrossFit, Hyrox, functional",
    icon: "fitness",
    athlete: "Train like Tia-Clair Toomey",
    color: "#8B5CF6",
  },
  {
    id: "court" as SportArchetype,
    name: "Court Player",
    description: "Basketball, volleyball, tennis",
    icon: "basketball",
    athlete: "Train like LeBron James",
    color: "#F59E0B",
  },
  {
    id: "field" as SportArchetype,
    name: "Field Player",
    description: "Soccer, football, lacrosse",
    icon: "football",
    athlete: "Train like Lionel Messi",
    color: "#22C55E",
  },
  {
    id: "swimmer" as SportArchetype,
    name: "Swimmer",
    description: "Pool, open water",
    icon: "water",
    athlete: "Train like Katie Ledecky",
    color: "#3B82F6",
  },
  {
    id: "combat" as SportArchetype,
    name: "Combat Athlete",
    description: "MMA, wrestling, boxing",
    icon: "shield",
    athlete: "Train like Steph Curry (intensity)",
    color: "#DC2626",
  },
  {
    id: "endurance" as SportArchetype,
    name: "Endurance",
    description: "Triathlon, cycling, rowing",
    icon: "bicycle",
    athlete: "Train like Jan Frodeno",
    color: "#0891B2",
  },
];

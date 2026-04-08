import { Avatar } from "@/context/AppContext";

export interface StoreItem {
  id: string;
  name: string;
  category: string;
  cost: number;
  description: string;
  gearColor?: string;
  icon: string;
  isNew?: boolean;
  slot: "top" | "bottom" | "background" | "accessory" | "set";
  avatarChanges?: Partial<Avatar>;
  previewLabel?: string;
}

export const STORE_CATEGORIES = ["All", "Tops", "Bottoms", "Footwear", "Headwear", "Accessories", "Sets", "Environments"];

export const STORE_ITEMS: StoreItem[] = [
  // ── Tops ───────────────────────────────────────────────────────────────────
  {
    id: "jersey_orange", name: "Performance Jersey", category: "Tops", slot: "top",
    cost: 80, description: "Lightweight moisture-wicking runner vest", gearColor: "#FF6B00",
    icon: "shirt", avatarChanges: { outfitPreset: 0, gearColor: "#FF6B00" }, previewLabel: "Runner Vest",
  },
  {
    id: "hoodie_navy", name: "Training Hoodie", category: "Tops", slot: "top",
    cost: 120, description: "Pre-workout warmup compression top", gearColor: "#1A3A5C",
    icon: "shirt", avatarChanges: { outfitPreset: 4, gearColor: "#1A3A5C" }, previewLabel: "CrossFit Hoodie",
  },
  {
    id: "compression_black", name: "Compression Top", category: "Tops", slot: "top",
    cost: 100, description: "High-performance lifter compression shirt", gearColor: "#111111",
    icon: "shirt", avatarChanges: { outfitPreset: 1, gearColor: "#111111" }, previewLabel: "Lifter Tank",
  },
  {
    id: "jersey_red", name: "Fire Kit Top", category: "Tops", slot: "top",
    cost: 150, description: "Premium court jersey — game day edition", gearColor: "#EF4444",
    icon: "shirt", isNew: true, avatarChanges: { outfitPreset: 2, gearColor: "#EF4444" }, previewLabel: "Court Jersey",
  },
  {
    id: "jersey_gold", name: "Champion Jersey", category: "Tops", slot: "top",
    cost: 200, description: "Elite field jersey in champion gold", gearColor: "#FFB800",
    icon: "shirt", avatarChanges: { outfitPreset: 3, gearColor: "#FFB800" }, previewLabel: "Field Jersey",
  },

  // ── Bottoms ─────────────────────────────────────────────────────────────────
  {
    id: "shorts_black", name: "Training Shorts", category: "Bottoms", slot: "bottom",
    cost: 60, description: "4-way stretch black training shorts", gearColor: "#222222",
    icon: "ellipsis-horizontal", avatarChanges: { gearColor: "#222222" }, previewLabel: "Black Shorts",
  },
  {
    id: "tights_navy", name: "Compression Tights", category: "Bottoms", slot: "bottom",
    cost: 90, description: "Full-length performance compression", gearColor: "#1A3A5C",
    icon: "ellipsis-horizontal", avatarChanges: { outfitPreset: 4, gearColor: "#1A3A5C" },
  },
  {
    id: "joggers_gray", name: "Recovery Joggers", category: "Bottoms", slot: "bottom",
    cost: 80, description: "Post-workout comfort joggers", gearColor: "#888888",
    icon: "ellipsis-horizontal", avatarChanges: { outfitPreset: 4, gearColor: "#888888" },
  },

  // ── Footwear ────────────────────────────────────────────────────────────────
  {
    id: "shoes_orange", name: "Race Flats", category: "Footwear", slot: "accessory",
    cost: 200, description: "Carbon-plated race day shoes", gearColor: "#FF6B00",
    icon: "footsteps", avatarChanges: { gearColor: "#FF6B00" },
  },
  {
    id: "shoes_black", name: "Training Shoes", category: "Footwear", slot: "accessory",
    cost: 150, description: "All-purpose training footwear", gearColor: "#1C1C1C",
    icon: "footsteps", avatarChanges: { gearColor: "#1C1C1C" },
  },
  {
    id: "cleats_green", name: "Field Cleats", category: "Footwear", slot: "accessory",
    cost: 180, description: "Multi-stud field cleats", gearColor: "#15803D",
    icon: "footsteps", avatarChanges: { gearColor: "#15803D" },
  },

  // ── Headwear ────────────────────────────────────────────────────────────────
  {
    id: "cap_black", name: "Performance Cap", category: "Headwear", slot: "accessory",
    cost: 50, description: "Sweat-wicking training cap", gearColor: "#1C1C1C",
    icon: "partly-sunny", avatarChanges: {},
  },
  {
    id: "visor_white", name: "Runner's Visor", category: "Headwear", slot: "accessory",
    cost: 40, description: "Lightweight sun visor for runners", gearColor: "#E5E7EB",
    icon: "partly-sunny", avatarChanges: {},
  },
  {
    id: "beanie_navy", name: "Training Beanie", category: "Headwear", slot: "accessory",
    cost: 45, description: "Cold weather performance beanie", gearColor: "#1A2340",
    icon: "partly-sunny", avatarChanges: {},
  },

  // ── Accessories ──────────────────────────────────────────────────────────────
  {
    id: "bands_orange", name: "Resistance Bands", category: "Accessories", slot: "accessory",
    cost: 35, description: "Mobility and activation bands", gearColor: "#FF6B00",
    icon: "link", avatarChanges: {},
  },
  {
    id: "bottle_white", name: "Momentum Bottle", category: "Accessories", slot: "accessory",
    cost: 60, description: "Insulated 1L water bottle", gearColor: "#94A3B8",
    icon: "water", avatarChanges: {},
  },
  {
    id: "earbuds_black", name: "Training Earbuds", category: "Accessories", slot: "accessory",
    cost: 80, description: "Wireless sport earbuds", gearColor: "#333",
    icon: "headset", avatarChanges: {},
  },

  // ── Sets ─────────────────────────────────────────────────────────────────────
  {
    id: "set_champion", name: "Champion Bundle", category: "Sets", slot: "set",
    cost: 450, description: "Full champion athlete outfit — gold field jersey + matching shorts",
    gearColor: "#FFB800", icon: "star", isNew: true,
    avatarChanges: { outfitPreset: 3, gearColor: "#FFB800" },
  },
  {
    id: "set_fire", name: "Fire Kit Bundle", category: "Sets", slot: "set",
    cost: 380, description: "Complete fire colorway — red court jersey + matching",
    gearColor: "#EF4444", icon: "flame",
    avatarChanges: { outfitPreset: 2, gearColor: "#EF4444" },
  },
  {
    id: "set_stealth", name: "Stealth Bundle", category: "Sets", slot: "set",
    cost: 350, description: "All-black lifter tank + shorts stealth set",
    gearColor: "#111111", icon: "moon",
    avatarChanges: { outfitPreset: 1, gearColor: "#111111" },
  },

  // ── Environments ──────────────────────────────────────────────────────────────
  {
    id: "env_track", name: "Olympic Track", category: "Environments", slot: "background",
    cost: 300, description: "Train on a world-class running track", gearColor: "#B03A2E",
    icon: "globe", avatarChanges: { background: 2 },
  },
  {
    id: "env_gym", name: "Elite Gym", category: "Environments", slot: "background",
    cost: 250, description: "State-of-the-art performance gym backdrop", gearColor: "#444",
    icon: "barbell", avatarChanges: { background: 1 },
  },
  {
    id: "env_arena", name: "Champion Arena", category: "Environments", slot: "background",
    cost: 400, description: "Packed arena basketball court atmosphere", gearColor: "#C8963A",
    icon: "trophy", avatarChanges: { background: 3 },
  },
  {
    id: "env_trail", name: "Ice Rink", category: "Environments", slot: "background",
    cost: 280, description: "Olympic ice rink environment", gearColor: "#93C5FD",
    icon: "snow", avatarChanges: { background: 4 },
  },
];

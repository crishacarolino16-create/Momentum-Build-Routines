export interface StoreItem {
  id: string;
  name: string;
  category: string;
  cost: number;
  description: string;
  gearColor?: string;
  icon: string;
  isNew?: boolean;
}

export const STORE_CATEGORIES = ["All", "Tops", "Bottoms", "Footwear", "Headwear", "Accessories", "Sets", "Environments"];

export const STORE_ITEMS: StoreItem[] = [
  // Tops
  { id: "jersey_orange", name: "Performance Jersey", category: "Tops", cost: 80, description: "Lightweight moisture-wicking jersey", gearColor: "#FF6B00", icon: "shirt" },
  { id: "hoodie_navy", name: "Training Hoodie", category: "Tops", cost: 120, description: "Pre-workout warmup hoodie", gearColor: "#1A2340", icon: "shirt" },
  { id: "compression_black", name: "Compression Top", category: "Tops", cost: 100, description: "High-performance compression shirt", gearColor: "#111111", icon: "shirt" },
  { id: "jersey_red", name: "Fire Kit Top", category: "Tops", cost: 150, description: "Premium game day jersey", gearColor: "#EF4444", icon: "shirt", isNew: true },
  { id: "jersey_gold", name: "Champion Jersey", category: "Tops", cost: 200, description: "Elite champion colorway", gearColor: "#FFB800", icon: "shirt" },

  // Bottoms
  { id: "shorts_black", name: "Training Shorts", category: "Bottoms", cost: 60, description: "4-way stretch shorts", icon: "ellipsis-horizontal" },
  { id: "tights_navy", name: "Compression Tights", category: "Bottoms", cost: 90, description: "Full-length performance tights", icon: "ellipsis-horizontal" },
  { id: "joggers_gray", name: "Recovery Joggers", category: "Bottoms", cost: 80, description: "Post-workout comfort joggers", icon: "ellipsis-horizontal" },

  // Footwear
  { id: "shoes_orange", name: "Race Flats", category: "Footwear", cost: 200, description: "Carbon-plated race day shoes", icon: "footsteps" },
  { id: "shoes_black", name: "Training Shoes", category: "Footwear", cost: 150, description: "All-purpose training footwear", icon: "footsteps" },
  { id: "cleats_green", name: "Field Cleats", category: "Footwear", cost: 180, description: "Multi-stud field cleats", icon: "footsteps" },

  // Headwear
  { id: "cap_black", name: "Performance Cap", category: "Headwear", cost: 50, description: "Sweat-wicking training cap", icon: "partly-sunny" },
  { id: "visor_white", name: "Runner's Visor", category: "Headwear", cost: 40, description: "Lightweight sun visor", icon: "partly-sunny" },
  { id: "beanie_navy", name: "Training Beanie", category: "Headwear", cost: 45, description: "Cold weather training beanie", icon: "partly-sunny" },

  // Accessories
  { id: "bands_orange", name: "Resistance Bands", category: "Accessories", cost: 35, description: "Mobility and activation bands", icon: "link" },
  { id: "bottle_white", name: "Momentum Bottle", category: "Accessories", cost: 60, description: "Insulated 1L water bottle", icon: "water" },
  { id: "earbuds_black", name: "Training Earbuds", category: "Accessories", cost: 80, description: "Wireless sport earbuds", icon: "headset" },

  // Sets
  { id: "set_champion", name: "Champion Bundle", category: "Sets", cost: 450, description: "Full champion athlete outfit", gearColor: "#FFB800", icon: "star", isNew: true },
  { id: "set_fire", name: "Fire Kit Bundle", category: "Sets", cost: 380, description: "Complete fire colorway set", gearColor: "#EF4444", icon: "flame" },
  { id: "set_stealth", name: "Stealth Bundle", category: "Sets", cost: 350, description: "All-black performance set", gearColor: "#111111", icon: "moon" },

  // Environments
  { id: "env_track", name: "Olympic Track", category: "Environments", cost: 300, description: "Your avatar trains on a world-class track", icon: "globe" },
  { id: "env_gym", name: "Elite Gym", category: "Environments", cost: 250, description: "State-of-the-art performance gym", icon: "barbell" },
  { id: "env_arena", name: "Champion Arena", category: "Environments", cost: 400, description: "Packed arena atmosphere", icon: "trophy" },
  { id: "env_trail", name: "Mountain Trail", category: "Environments", cost: 280, description: "Epic mountain trail environment", icon: "trail-sign" },
];

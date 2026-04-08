import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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

import { AvatarDisplay } from "@/components/AvatarDisplay";
import { GradientHeader } from "@/components/GradientHeader";
import { Avatar, useApp } from "@/context/AppContext";
import { STORE_CATEGORIES, STORE_ITEMS, StoreItem } from "@/data/storeItems";
import { useColors } from "@/hooks/useColors";

// ─── Mini avatar preview ──────────────────────────────────────────────────────

function ItemAvatarPreview({ item, baseAvatar }: { item: StoreItem; baseAvatar: Avatar | null }) {
  if (!baseAvatar) return null;
  const previewAvatar: Avatar = {
    ...baseAvatar,
    ...(item.avatarChanges ?? {}),
    background: 0,
    state: "training",
  };
  return <AvatarDisplay avatar={previewAvatar} size="small" animated={false} style={{ alignSelf: "center" }} />;
}

// ─── Store item card ──────────────────────────────────────────────────────────

function StoreItemCard({
  item, owned, equipped, onBuy, onEquip, baseAvatar,
}: {
  item: StoreItem; owned: boolean; equipped: boolean;
  onBuy: () => void; onEquip: () => void; baseAvatar: Avatar | null;
}) {
  const colors = useColors();
  return (
    <View style={[styles.itemCard, {
      backgroundColor: equipped ? colors.gold + "12" : owned ? colors.success + "08" : colors.card,
      borderColor: equipped ? colors.gold + "50" : owned ? colors.success + "40" : colors.border,
      borderRadius: colors.radius,
    }]}>
      {item.isNew && !owned && (
        <View style={[styles.badge, { backgroundColor: colors.orange, borderRadius: 8, right: 8, top: 8 }]}>
          <Text style={[styles.badgeText, { fontFamily: "Inter_700Bold" }]}>NEW</Text>
        </View>
      )}
      {equipped && (
        <View style={[styles.badge, { backgroundColor: colors.gold, borderRadius: 8, right: 8, top: 8 }]}>
          <Text style={[styles.badgeText, { fontFamily: "Inter_700Bold" }]}>WORN</Text>
        </View>
      )}

      {/* Preview area */}
      <View style={styles.previewArea}>
        {baseAvatar ? (
          <ItemAvatarPreview item={item} baseAvatar={baseAvatar} />
        ) : (
          <View style={[styles.iconFallback, { backgroundColor: (item.gearColor ?? colors.orange) + "20", borderRadius: 28 }]}>
            <Ionicons name={item.icon as any} size={32} color={item.gearColor ?? colors.orange} />
          </View>
        )}
      </View>

      <Text style={[styles.itemName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={[styles.itemDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>
        {item.description}
      </Text>

      {owned ? (
        <TouchableOpacity
          onPress={onEquip}
          style={[styles.actionBtn, {
            backgroundColor: equipped ? colors.gold + "22" : colors.success + "18",
            borderRadius: colors.radius - 2,
          }]}
          activeOpacity={0.8}
        >
          <Ionicons name={equipped ? "checkmark-circle" : "shirt-outline"} size={14} color={equipped ? colors.gold : colors.success} />
          <Text style={[styles.actionBtnText, { color: equipped ? colors.gold : colors.success, fontFamily: "Inter_600SemiBold" }]}>
            {equipped ? "Wearing" : "Wear It"}
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={onBuy}
          style={[styles.actionBtn, { backgroundColor: colors.orange, borderRadius: colors.radius - 2 }]}
          activeOpacity={0.8}
        >
          <Ionicons name="star" size={14} color="#fff" />
          <Text style={[styles.actionBtnText, { color: "#fff", fontFamily: "Inter_600SemiBold" }]}>
            {item.cost}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

type StoreTab = "store" | "closet";

export default function StoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb  = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, avatar, purchaseItem, equipItem } = useApp();
  const [activeCategory, setActiveCategory] = useState("All");
  const [storeTab, setStoreTab] = useState<StoreTab>("store");

  const ownedItems   = STORE_ITEMS.filter((i) => user?.ownedItems.includes(i.id));
  const equippedIds  = user?.equippedItems ?? [];

  const filteredItems = activeCategory === "All"
    ? STORE_ITEMS
    : STORE_ITEMS.filter((i) => i.category === activeCategory);

  const handleBuy = (item: StoreItem) => {
    if (!user) return;
    if (user.ownedItems.includes(item.id)) return;
    if (user.coins < item.cost) {
      Alert.alert("Not enough coins", `You need ${item.cost - user.coins} more coins. Complete habits to earn more!`, [{ text: "Got it" }]);
      return;
    }
    Alert.alert(`Buy ${item.name}?`, `Spend ${item.cost} coins — you have ${user.coins}.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: `Buy — ${item.cost} coins`,
        onPress: () => {
          const ok = purchaseItem(item.id, item.cost);
          if (ok) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setStoreTab("closet");
          }
        },
      },
    ]);
  };

  const handleEquip = (item: StoreItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    equipItem(item.id, item.avatarChanges as Partial<Avatar>);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GradientHeader
        title="Avatar Store"
        subtitle="Earn coins by completing habits"
        right={
          <View style={[styles.coinDisplay, { backgroundColor: colors.gold + "20", borderColor: colors.gold + "40", borderRadius: 20 }]}>
            <Ionicons name="star" size={14} color={colors.gold} />
            <Text style={[styles.coinCount, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{user?.coins ?? 0}</Text>
          </View>
        }
      />

      {/* Earn-coins strip */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hintsRow} style={styles.hintsScroll}>
        {[
          { icon: "log-in",         label: "Daily login",    coins: "+5"  },
          { icon: "checkmark-circle", label: "All habits",   coins: "+10" },
          { icon: "flame",          label: "7-day streak",   coins: "+50" },
          { icon: "people",         label: "Team complete",  coins: "+25" },
        ].map((h) => (
          <View key={h.label} style={[styles.hintChip, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Ionicons name={h.icon as any} size={13} color={colors.orange} />
            <Text style={[styles.hintLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{h.label}</Text>
            <Text style={[styles.hintCoins, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{h.coins}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Store | Closet tabs */}
      <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
        {(["store", "closet"] as StoreTab[]).map((tab) => (
          <Pressable key={tab} onPress={() => setStoreTab(tab)}
            style={[styles.mainTab, { borderBottomColor: storeTab === tab ? colors.orange : "transparent" }]}>
            <Ionicons name={tab === "store" ? "storefront-outline" : "shirt-outline"} size={16}
              color={storeTab === tab ? colors.orange : colors.mutedForeground} />
            <Text style={[styles.mainTabText, {
              color: storeTab === tab ? colors.orange : colors.mutedForeground,
              fontFamily: storeTab === tab ? "Inter_700Bold" : "Inter_400Regular",
            }]}>
              {tab === "store" ? "Store" : `Closet (${ownedItems.length})`}
            </Text>
          </Pressable>
        ))}
      </View>

      {storeTab === "store" ? (
        <>
          {/* Category filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catRow} style={[styles.catScroll, { borderBottomColor: colors.border }]}>
            {STORE_CATEGORIES.map((cat) => (
              <Pressable key={cat} onPress={() => setActiveCategory(cat)}
                style={[styles.catTab, { borderBottomColor: activeCategory === cat ? colors.orange : "transparent" }]}>
                <Text style={[styles.catLabel, {
                  color: activeCategory === cat ? colors.orange : colors.mutedForeground,
                  fontFamily: activeCategory === cat ? "Inter_600SemiBold" : "Inter_400Regular",
                }]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.grid, { paddingBottom: bottomPad + 100 }]}>
            <View style={styles.itemsGrid}>
              {filteredItems.map((item) => (
                <StoreItemCard
                  key={item.id}
                  item={item}
                  owned={user?.ownedItems.includes(item.id) ?? false}
                  equipped={equippedIds.includes(item.id)}
                  onBuy={() => handleBuy(item)}
                  onEquip={() => handleEquip(item)}
                  baseAvatar={avatar}
                />
              ))}
            </View>
          </ScrollView>
        </>
      ) : (
        /* ── Closet ── */
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.grid, { paddingBottom: bottomPad + 100 }]}>
          {ownedItems.length === 0 ? (
            <View style={[styles.emptyCloset, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              <Ionicons name="shirt-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                Your closet is empty
              </Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Purchase items from the Store and they'll appear here. Equip them to update your avatar everywhere.
              </Text>
              <TouchableOpacity onPress={() => setStoreTab("store")} style={[styles.browseBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}>
                <Ionicons name="storefront-outline" size={16} color="#fff" />
                <Text style={[styles.browseBtnText, { fontFamily: "Inter_600SemiBold" }]}>Browse Store</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Current avatar preview */}
              {avatar && (
                <View style={[styles.closetAvatarCard, { backgroundColor: colors.navyDeep, borderRadius: colors.radius + 4 }]}>
                  <Text style={[styles.closetAvatarTitle, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium" }]}>
                    CURRENT LOOK
                  </Text>
                  <AvatarDisplay avatar={avatar} size="medium" animated style={{ alignSelf: "center" }} />
                  <Text style={[styles.closetAvatarHint, { color: "rgba(255,255,255,0.35)", fontFamily: "Inter_400Regular" }]}>
                    Tap "Wear It" below to update your avatar
                  </Text>
                </View>
              )}

              <Text style={[styles.closetHint, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {equippedIds.length > 0
                  ? `${equippedIds.filter((id) => ownedItems.find((i) => i.id === id)).length} item(s) equipped`
                  : "Tap items below to equip them"}
              </Text>

              <View style={styles.itemsGrid}>
                {ownedItems.map((item) => (
                  <StoreItemCard
                    key={item.id}
                    item={item}
                    owned
                    equipped={equippedIds.includes(item.id)}
                    onBuy={() => {}}
                    onEquip={() => handleEquip(item)}
                    baseAvatar={avatar}
                  />
                ))}
              </View>
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  coinDisplay: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  coinCount: { fontSize: 15 },

  hintsScroll: { paddingVertical: 10, flexGrow: 0 },
  hintsRow: { paddingHorizontal: 20, gap: 8 },
  hintChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
  hintLabel: { fontSize: 12 },
  hintCoins: { fontSize: 12 },

  tabRow: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 8 },
  mainTab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderBottomWidth: 2 },
  mainTabText: { fontSize: 14 },

  catScroll: { borderBottomWidth: 1, flexGrow: 0 },
  catRow: { paddingHorizontal: 16, gap: 0 },
  catTab: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 2 },
  catLabel: { fontSize: 14 },

  grid: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
  itemsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },

  itemCard: { width: "47%", padding: 12, borderWidth: 1, gap: 8, position: "relative" },
  badge: { position: "absolute", zIndex: 10, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: "#fff", fontSize: 9 },
  previewArea: { height: 110, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  iconFallback: { width: 56, height: 56, alignItems: "center", justifyContent: "center" },
  itemName: { fontSize: 13 },
  itemDesc: { fontSize: 11, lineHeight: 16 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 9, marginTop: 2 },
  actionBtnText: { fontSize: 13 },

  // Closet
  closetAvatarCard: { padding: 20, gap: 12, alignItems: "center" },
  closetAvatarTitle: { fontSize: 11, letterSpacing: 1.4, textTransform: "uppercase" },
  closetAvatarHint: { fontSize: 12, textAlign: "center" },
  closetHint: { fontSize: 13, textAlign: "center", paddingHorizontal: 8 },

  emptyCloset: { padding: 40, alignItems: "center", gap: 14, borderWidth: 1, marginTop: 8 },
  emptyTitle: { fontSize: 18 },
  emptySub: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  browseBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 20, paddingVertical: 12, marginTop: 4 },
  browseBtnText: { color: "#fff", fontSize: 15 },
});

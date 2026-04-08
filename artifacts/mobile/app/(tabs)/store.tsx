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

// ─── Mini avatar preview for each store item ─────────────────────────────────

function ItemAvatarPreview({ item, baseAvatar }: { item: StoreItem; baseAvatar: Avatar | null }) {
  if (!baseAvatar) return null;
  const previewAvatar: Avatar = {
    ...baseAvatar,
    ...(item.avatarChanges ?? {}),
    background: 0, // always None for the store card preview
    state: "training",
  };
  return (
    <AvatarDisplay
      avatar={previewAvatar}
      size="small"
      animated={false}
      style={{ alignSelf: "center" }}
    />
  );
}

// ─── Store item card ──────────────────────────────────────────────────────────

function StoreItemCard({
  item,
  owned,
  equipped,
  onBuy,
  onEquip,
  baseAvatar,
  showEquip,
}: {
  item: StoreItem;
  owned: boolean;
  equipped: boolean;
  onBuy: () => void;
  onEquip: () => void;
  baseAvatar: Avatar | null;
  showEquip?: boolean;
}) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.itemCard,
        {
          backgroundColor: equipped
            ? colors.gold + "14"
            : owned
            ? colors.success + "10"
            : colors.card,
          borderColor: equipped
            ? colors.gold + "50"
            : owned
            ? colors.success + "40"
            : colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      {item.isNew && !owned && (
        <View style={[styles.newBadge, { backgroundColor: colors.orange, borderRadius: 8 }]}>
          <Text style={[styles.newText, { fontFamily: "Inter_700Bold" }]}>NEW</Text>
        </View>
      )}
      {equipped && (
        <View style={[styles.wornBadge, { backgroundColor: colors.gold, borderRadius: 8 }]}>
          <Text style={[styles.newText, { fontFamily: "Inter_700Bold" }]}>WORN</Text>
        </View>
      )}

      {/* Mini avatar preview wearing the item */}
      <View style={styles.previewArea}>
        <ItemAvatarPreview item={item} baseAvatar={baseAvatar} />
      </View>

      <Text
        style={[styles.itemName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
        numberOfLines={1}
      >
        {item.name}
      </Text>
      <Text
        style={[styles.itemDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}
        numberOfLines={2}
      >
        {item.description}
      </Text>

      {/* Buy or Wear button */}
      {owned ? (
        <TouchableOpacity
          onPress={onEquip}
          style={[
            styles.buyBtn,
            {
              backgroundColor: equipped ? colors.gold + "25" : colors.success + "20",
              borderRadius: colors.radius - 2,
            },
          ]}
          activeOpacity={0.8}
        >
          <Ionicons
            name={equipped ? "checkmark-circle" : "shirt"}
            size={14}
            color={equipped ? colors.gold : colors.success}
          />
          <Text
            style={[
              styles.buyBtnText,
              {
                color: equipped ? colors.gold : colors.success,
                fontFamily: "Inter_600SemiBold",
              },
            ]}
          >
            {equipped ? "Wearing" : "Wear It"}
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={onBuy}
          style={[styles.buyBtn, { backgroundColor: colors.orange, borderRadius: colors.radius - 2 }]}
          activeOpacity={0.8}
        >
          <Ionicons name="star" size={14} color="#fff" />
          <Text style={[styles.buyBtnText, { color: "#fff", fontFamily: "Inter_600SemiBold" }]}>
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
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, avatar, purchaseItem, equipItem } = useApp();
  const [activeCategory, setActiveCategory] = useState("All");
  const [storeTab, setStoreTab] = useState<StoreTab>("store");

  const ownedItems = STORE_ITEMS.filter((i) => user?.ownedItems.includes(i.id));
  const equippedIds = user?.equippedItems ?? [];

  const filteredItems =
    activeCategory === "All"
      ? STORE_ITEMS
      : STORE_ITEMS.filter((item) => item.category === activeCategory);

  const handleBuy = (item: StoreItem) => {
    if (!user) return;
    if (user.ownedItems.includes(item.id)) return;

    if (user.coins < item.cost) {
      Alert.alert(
        "Not enough coins",
        `You need ${item.cost - user.coins} more coins. Complete habits to earn more!`,
        [{ text: "Got it" }]
      );
      return;
    }

    Alert.alert(
      `Buy ${item.name}?`,
      `Spend ${item.cost} coins (you have ${user.coins}).`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: `Buy — ${item.cost} coins`,
          onPress: () => {
            const ok = purchaseItem(item.id, item.cost);
            if (ok) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              // Auto-switch to closet so user sees their new item
              setStoreTab("closet");
            }
          },
        },
      ]
    );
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
          <View
            style={[
              styles.coinDisplay,
              { backgroundColor: colors.gold + "20", borderColor: colors.gold + "40", borderRadius: 20 },
            ]}
          >
            <Ionicons name="star" size={14} color={colors.gold} />
            <Text style={[styles.coinCount, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
              {user?.coins ?? 0}
            </Text>
          </View>
        }
      />

      {/* ── Earn-coins hint strip ── */}
      <View style={styles.earningHints}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hintsRow}>
          {[
            { icon: "log-in", label: "Daily login", coins: "+5" },
            { icon: "checkmark-circle", label: "All habits done", coins: "+10" },
            { icon: "flame", label: "7-day streak", coins: "+50" },
            { icon: "people", label: "Team complete", coins: "+25" },
          ].map((hint) => (
            <View
              key={hint.label}
              style={[
                styles.hintChip,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Ionicons name={hint.icon as any} size={14} color={colors.orange} />
              <Text style={[styles.hintText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {hint.label}
              </Text>
              <Text style={[styles.hintCoins, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
                {hint.coins}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ── Store | Closet tabs ── */}
      <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
        {(["store", "closet"] as StoreTab[]).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setStoreTab(tab)}
            style={[
              styles.mainTab,
              { borderBottomColor: storeTab === tab ? colors.orange : "transparent" },
            ]}
          >
            <Ionicons
              name={tab === "store" ? "storefront" : "shirt"}
              size={16}
              color={storeTab === tab ? colors.orange : colors.mutedForeground}
            />
            <Text
              style={[
                styles.mainTabText,
                {
                  color: storeTab === tab ? colors.orange : colors.mutedForeground,
                  fontFamily: storeTab === tab ? "Inter_700Bold" : "Inter_400Regular",
                },
              ]}
            >
              {tab === "store" ? "Store" : `Closet (${ownedItems.length})`}
            </Text>
          </Pressable>
        ))}
      </View>

      {storeTab === "store" ? (
        <>
          {/* Category filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
            style={[styles.categoryScroll, { borderBottomColor: colors.border }]}
          >
            {STORE_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[
                  styles.catTab,
                  { borderBottomColor: activeCategory === cat ? colors.orange : "transparent" },
                ]}
              >
                <Text
                  style={[
                    styles.catLabel,
                    {
                      color: activeCategory === cat ? colors.orange : colors.mutedForeground,
                      fontFamily: activeCategory === cat ? "Inter_600SemiBold" : "Inter_400Regular",
                    },
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.grid, { paddingBottom: bottomPad + 100 }]}
          >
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
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.grid, { paddingBottom: bottomPad + 100 }]}
        >
          {ownedItems.length === 0 ? (
            <View style={[styles.emptyCloset, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              <Ionicons name="shirt-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                Your closet is empty
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Purchase items from the Store tab. They'll appear here and you can wear them on your avatar.
              </Text>
            </View>
          ) : (
            <>
              <Text style={[styles.closetHint, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Tap "Wear It" to put an item on your avatar. Changes appear immediately on your dashboard and profile.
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
                    showEquip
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
  coinDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  coinCount: { fontSize: 15 },
  earningHints: { paddingVertical: 10 },
  hintsRow: { paddingHorizontal: 20, gap: 8 },
  hintChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  hintText: { fontSize: 12 },
  hintCoins: { fontSize: 12 },
  tabRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingHorizontal: 8,
  },
  mainTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  mainTabText: { fontSize: 14 },
  categoryScroll: { borderBottomWidth: 1 },
  categoryRow: { paddingHorizontal: 16, gap: 0 },
  catTab: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 2 },
  catLabel: { fontSize: 14 },
  grid: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
  itemsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  itemCard: {
    width: "47%",
    padding: 12,
    borderWidth: 1,
    gap: 8,
    position: "relative",
  },
  newBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    zIndex: 10,
  },
  wornBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    zIndex: 10,
  },
  newText: { color: "#fff", fontSize: 9 },
  previewArea: {
    height: 110,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  itemName: { fontSize: 13 },
  itemDesc: { fontSize: 11, lineHeight: 16 },
  buyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    marginTop: 2,
  },
  buyBtnText: { fontSize: 13 },
  emptyCloset: {
    padding: 48,
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    marginTop: 8,
  },
  emptyTitle: { fontSize: 18 },
  emptySubtitle: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  closetHint: { fontSize: 13, textAlign: "center", lineHeight: 20, paddingHorizontal: 8, paddingBottom: 4 },
});

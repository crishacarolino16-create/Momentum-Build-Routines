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

import { GradientHeader } from "@/components/GradientHeader";
import { useApp } from "@/context/AppContext";
import { STORE_CATEGORIES, STORE_ITEMS, StoreItem } from "@/data/storeItems";
import { useColors } from "@/hooks/useColors";

function StoreItemCard({ item, owned, onBuy }: { item: StoreItem; owned: boolean; onBuy: () => void }) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.itemCard,
        {
          backgroundColor: owned ? colors.success + "10" : colors.card,
          borderColor: owned ? colors.success + "40" : colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      {item.isNew && !owned && (
        <View style={[styles.newBadge, { backgroundColor: colors.orange, borderRadius: 8 }]}>
          <Text style={[styles.newText, { fontFamily: "Inter_700Bold" }]}>NEW</Text>
        </View>
      )}
      <View style={[styles.itemIcon, { backgroundColor: item.gearColor ? item.gearColor + "25" : colors.muted, borderRadius: colors.radius - 2 }]}>
        <Ionicons name={item.icon as any || "star"} size={28} color={item.gearColor ?? colors.orange} />
      </View>
      <Text style={[styles.itemName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={[styles.itemDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>
        {item.description}
      </Text>
      <TouchableOpacity
        onPress={onBuy}
        disabled={owned}
        style={[
          styles.buyBtn,
          {
            backgroundColor: owned ? colors.success + "20" : colors.orange,
            borderRadius: colors.radius - 2,
          },
        ]}
        activeOpacity={0.8}
      >
        {owned ? (
          <>
            <Ionicons name="checkmark" size={14} color={colors.success} />
            <Text style={[styles.buyBtnText, { color: colors.success, fontFamily: "Inter_600SemiBold" }]}>Owned</Text>
          </>
        ) : (
          <>
            <Ionicons name="star" size={14} color="#fff" />
            <Text style={[styles.buyBtnText, { color: "#fff", fontFamily: "Inter_600SemiBold" }]}>{item.cost}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

export default function StoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, purchaseItem } = useApp();
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredItems = activeCategory === "All"
    ? STORE_ITEMS
    : STORE_ITEMS.filter((item) => item.category === activeCategory);

  const handleBuy = (item: StoreItem) => {
    if (!user) return;
    if (user.ownedItems.includes(item.id)) return;

    if (user.coins < item.cost) {
      Alert.alert(
        "Not enough coins",
        `You need ${item.cost - user.coins} more coins to buy this item. Complete habits to earn more!`,
        [{ text: "Got it" }]
      );
      return;
    }

    Alert.alert(
      `Buy ${item.name}?`,
      `This will cost ${item.cost} Momentum Coins. You have ${user.coins}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: `Buy for ${item.cost}`,
          onPress: () => {
            const success = purchaseItem(item.id, item.cost);
            if (success) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GradientHeader
        title="Avatar Store"
        subtitle="Earn coins by completing habits"
        right={
          <View style={[styles.coinDisplay, { backgroundColor: colors.gold + "20", borderColor: colors.gold + "40", borderRadius: 20 }]}>
            <Ionicons name="star" size={14} color={colors.gold} />
            <Text style={[styles.coinCount, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
              {user?.coins ?? 0}
            </Text>
          </View>
        }
      />

      <View style={styles.earningHints}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hintsRow}>
          {[
            { icon: "log-in", label: "Daily login", coins: "+5" },
            { icon: "checkmark-circle", label: "All habits done", coins: "+10" },
            { icon: "flame", label: "7-day streak", coins: "+50" },
            { icon: "people", label: "Team complete", coins: "+25" },
          ].map((hint) => (
            <View key={hint.label} style={[styles.hintChip, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <Ionicons name={hint.icon as any} size={14} color={colors.orange} />
              <Text style={[styles.hintText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{hint.label}</Text>
              <Text style={[styles.hintCoins, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{hint.coins}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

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
            <Text style={[styles.catLabel, { color: activeCategory === cat ? colors.orange : colors.mutedForeground, fontFamily: activeCategory === cat ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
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
              onBuy={() => handleBuy(item)}
            />
          ))}
        </View>
      </ScrollView>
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
  categoryScroll: { borderBottomWidth: 1 },
  categoryRow: { paddingHorizontal: 16, gap: 0 },
  catTab: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 2 },
  catLabel: { fontSize: 14 },
  grid: { paddingHorizontal: 16, paddingTop: 16 },
  itemsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  itemCard: {
    width: "47%",
    padding: 14,
    borderWidth: 1,
    gap: 8,
    position: "relative",
  },
  newBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  newText: { color: "#fff", fontSize: 9 },
  itemIcon: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: { fontSize: 13 },
  itemDesc: { fontSize: 11, lineHeight: 16 },
  buyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    marginTop: 4,
  },
  buyBtnText: { fontSize: 13 },
});

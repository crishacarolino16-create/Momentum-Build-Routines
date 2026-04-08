import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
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
import { StoreItemIcon } from "@/components/StoreItemIcon";
import { Avatar, useApp } from "@/context/AppContext";
import { STORE_CATEGORIES, STORE_ITEMS, StoreItem } from "@/data/storeItems";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLOR: Record<string, string> = {
  All:          "#FF6B00",
  Tops:         "#FF6B00",
  Bottoms:      "#3B82F6",
  Footwear:     "#22C55E",
  Accessories:  "#8B5CF6",
  Sets:         "#FFB800",
  Environments: "#3B82F6",
};

// ─── In-app confirm dialog (replaces Alert.alert which is blocked in iframes) ──

function ConfirmDialog({
  visible, title, body, confirmLabel, confirmColor,
  onConfirm, onCancel,
}: {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  confirmColor?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const colors = useColors();
  if (!visible) return null;
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <Pressable style={styles.dialogOverlay} onPress={onCancel}>
        <Pressable onPress={() => {}} style={[styles.dialogBox, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}>
          <Text style={[styles.dialogTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>{title}</Text>
          <Text style={[styles.dialogBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{body}</Text>
          <View style={styles.dialogBtns}>
            <TouchableOpacity onPress={onCancel} style={[styles.dialogBtn, { backgroundColor: "rgba(255,255,255,0.07)", borderRadius: colors.radius }]}>
              <Text style={[styles.dialogBtnText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onConfirm} style={[styles.dialogBtn, { backgroundColor: confirmColor ?? colors.orange, borderRadius: colors.radius }]}>
              <Text style={[styles.dialogBtnText, { color: "#fff", fontFamily: "Inter_700Bold" }]}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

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

      {/* Preview */}
      <View style={styles.previewArea}>
        <View style={[styles.iconFallback, { backgroundColor: (item.gearColor ?? colors.orange) + "18", borderRadius: 16 }]}>
          <StoreItemIcon itemId={item.id} color={item.gearColor ?? colors.orange} size={52} />
        </View>
      </View>

      <Text style={[styles.itemName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={[styles.itemDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>
        {item.description}
      </Text>

      {owned ? (
        <TouchableOpacity onPress={onEquip}
          style={[styles.actionBtn, {
            backgroundColor: equipped ? colors.gold + "22" : colors.success + "18",
            borderRadius: colors.radius - 2,
          }]}
          activeOpacity={0.8}
        >
          <Ionicons name={equipped ? "checkmark-circle" : "shirt-outline"} size={14}
            color={equipped ? colors.gold : colors.success} />
          <Text style={[styles.actionBtnText, { color: equipped ? colors.gold : colors.success, fontFamily: "Inter_600SemiBold" }]}>
            {equipped ? "Wearing" : "Wear It"}
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={onBuy}
          style={[styles.actionBtn, { backgroundColor: colors.orange, borderRadius: colors.radius - 2 }]}
          activeOpacity={0.8}
        >
          <Ionicons name="star" size={14} color="#fff" />
          <Text style={[styles.actionBtnText, { color: "#fff", fontFamily: "Inter_600SemiBold" }]}>
            {item.cost} coins
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── "Not enough coins" info sheet ───────────────────────────────────────────

function InsufficientCoinsSheet({ visible, needed, have, onClose }: {
  visible: boolean; needed: number; have: number; onClose: () => void;
}) {
  const colors = useColors();
  if (!visible) return null;
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.dialogOverlay} onPress={onClose}>
        <Pressable onPress={() => {}} style={[styles.infoSheet, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}>
          <View style={[styles.infoIconCircle, { backgroundColor: colors.gold + "18" }]}>
            <Ionicons name="star" size={32} color={colors.gold} />
          </View>
          <Text style={[styles.infoTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Not Enough Coins
          </Text>
          <Text style={[styles.infoBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            You need <Text style={{ color: colors.gold, fontFamily: "Inter_700Bold" }}>{needed}</Text> coins but only have <Text style={{ color: colors.gold, fontFamily: "Inter_700Bold" }}>{have}</Text>. Complete habits daily to earn more!
          </Text>
          <View style={styles.earnHints}>
            {[
              { icon: "checkmark-circle-outline", label: "Complete all today's habits", coins: "+10" },
              { icon: "flame-outline",            label: "Keep a 7-day streak",         coins: "+50" },
              { icon: "log-in-outline",            label: "Daily login bonus",           coins: "+5"  },
            ].map((h) => (
              <View key={h.label} style={[styles.earnRow, { borderBottomColor: "rgba(255,255,255,0.06)" }]}>
                <Ionicons name={h.icon as any} size={16} color={colors.orange} />
                <Text style={[styles.earnLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{h.label}</Text>
                <Text style={[styles.earnCoins, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{h.coins}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity onPress={onClose}
            style={[styles.infoCloseBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}>
            <Text style={[styles.infoBtnText, { fontFamily: "Inter_700Bold" }]}>Got It</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Success toast (appears briefly after purchase) ───────────────────────────

function PurchaseSuccessToast({ visible, itemName }: { visible: boolean; itemName: string }) {
  const colors = useColors();
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={styles.toastWrapper}>
      <View style={[styles.toast, { backgroundColor: colors.success, borderRadius: 24 }]}>
        <Ionicons name="checkmark-circle" size={18} color="#fff" />
        <Text style={[styles.toastText, { fontFamily: "Inter_600SemiBold" }]}>
          {itemName} added to your closet!
        </Text>
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

type StoreTab = "store" | "closet";

interface PurchaseDialog {
  item: StoreItem;
  visible: boolean;
}

export default function StoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb  = Platform.OS === "web";
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { user, avatar, purchaseItem, equipItem } = useApp();
  const [activeCategory, setActiveCategory] = useState("All");
  const [storeTab, setStoreTab] = useState<StoreTab>("store");
  const [purchaseDialog, setPurchaseDialog] = useState<PurchaseDialog | null>(null);
  const [insufficientSheet, setInsufficientSheet] = useState<{ needed: number; have: number } | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const ownedItems  = STORE_ITEMS.filter((i) => user?.ownedItems.includes(i.id));
  const equippedIds = user?.equippedItems ?? [];

  const filteredItems = activeCategory === "All"
    ? STORE_ITEMS
    : STORE_ITEMS.filter((i) => i.category === activeCategory);

  const handleBuy = (item: StoreItem) => {
    if (!user) return;
    if (user.ownedItems.includes(item.id)) return;
    if (user.coins < item.cost) {
      setInsufficientSheet({ needed: item.cost, have: user.coins });
      return;
    }
    // Show in-app confirmation dialog
    setPurchaseDialog({ item, visible: true });
  };

  const confirmPurchase = () => {
    if (!purchaseDialog) return;
    const { item } = purchaseDialog;
    setPurchaseDialog(null);
    const ok = purchaseItem(item.id, item.cost);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Show success toast briefly
      setSuccessToast(item.name);
      setTimeout(() => setSuccessToast(null), 2500);
      // Switch to closet
      setTimeout(() => setStoreTab("closet"), 600);
    }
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
            <Text style={[styles.coinCount, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
              {user?.coins ?? 0}
            </Text>
          </View>
        }
      />

      {/* Earn-coins strip */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hintsRow} style={styles.hintsScroll}>
        {[
          { icon: "log-in",           label: "Daily login",   coins: "+5"  },
          { icon: "checkmark-circle", label: "All habits",    coins: "+10" },
          { icon: "flame",            label: "7-day streak",  coins: "+50" },
          { icon: "people",           label: "Team complete", coins: "+25" },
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
            {STORE_CATEGORIES.map((cat) => {
              const catColor = CATEGORY_COLOR[cat] ?? colors.orange;
              const isActive = activeCategory === cat;
              return (
                <Pressable key={cat} onPress={() => setActiveCategory(cat)}
                  style={[styles.catTab, {
                    backgroundColor: isActive ? catColor + "18" : "transparent",
                    borderRadius: 20,
                    borderBottomColor: isActive ? catColor : "transparent",
                  }]}>
                  <Text style={[styles.catLabel, {
                    color: isActive ? catColor : colors.mutedForeground,
                    fontFamily: isActive ? "Inter_600SemiBold" : "Inter_400Regular",
                  }]}>{cat}</Text>
                </Pressable>
              );
            })}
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
                Purchase items from the Store and they'll appear here. Equip them to update your avatar.
              </Text>
              <TouchableOpacity onPress={() => setStoreTab("store")}
                style={[styles.browseBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}>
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
                {equippedIds.filter((id) => ownedItems.find((i) => i.id === id)).length > 0
                  ? `${equippedIds.filter((id) => ownedItems.find((i) => i.id === id)).length} item(s) equipped`
                  : "Tap items below to equip them on your avatar"}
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

      {/* ── Overlays ── */}

      {/* Purchase confirmation dialog */}
      <ConfirmDialog
        visible={!!purchaseDialog?.visible}
        title={`Buy ${purchaseDialog?.item.name ?? ""}?`}
        body={`This will cost ${purchaseDialog?.item.cost ?? 0} coins. You currently have ${user?.coins ?? 0} coins — you'll have ${(user?.coins ?? 0) - (purchaseDialog?.item.cost ?? 0)} left after this purchase.`}
        confirmLabel={`Buy — ${purchaseDialog?.item.cost ?? 0} coins`}
        confirmColor={colors.orange}
        onConfirm={confirmPurchase}
        onCancel={() => setPurchaseDialog(null)}
      />

      {/* Insufficient coins sheet */}
      <InsufficientCoinsSheet
        visible={!!insufficientSheet}
        needed={insufficientSheet?.needed ?? 0}
        have={insufficientSheet?.have ?? 0}
        onClose={() => setInsufficientSheet(null)}
      />

      {/* Success toast */}
      <PurchaseSuccessToast visible={!!successToast} itemName={successToast ?? ""} />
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

  catScroll: { borderBottomWidth: 1, flexGrow: 0, minHeight: 48 },
  catRow: { paddingHorizontal: 16, gap: 4, alignItems: "center" },
  catTab: { paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 2 },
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

  // Confirm dialog
  dialogOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center", justifyContent: "center", padding: 24,
  },
  dialogBox: { width: "100%", maxWidth: 380, padding: 24, gap: 14, borderWidth: 1 },
  dialogTitle: { fontSize: 18 },
  dialogBody: { fontSize: 14, lineHeight: 22 },
  dialogBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  dialogBtn: { flex: 1, height: 48, alignItems: "center", justifyContent: "center" },
  dialogBtnText: { fontSize: 15 },

  // Insufficient coins sheet
  infoSheet: { width: "100%", maxWidth: 380, padding: 28, gap: 16, borderWidth: 1, alignItems: "center" },
  infoIconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  infoTitle: { fontSize: 20 },
  infoBody: { fontSize: 14, lineHeight: 22, textAlign: "center" },
  earnHints: { width: "100%", gap: 0 },
  earnRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  earnLabel: { flex: 1, fontSize: 13 },
  earnCoins: { fontSize: 13 },
  infoCloseBtn: { height: 48, width: "100%", alignItems: "center", justifyContent: "center", marginTop: 4 },
  infoBtnText: { color: "#fff", fontSize: 16 },

  // Success toast
  toastWrapper: { position: "absolute", bottom: 100, left: 0, right: 0, alignItems: "center", zIndex: 999 },
  toast: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 18, paddingVertical: 12 },
  toastText: { color: "#fff", fontSize: 14 },
});

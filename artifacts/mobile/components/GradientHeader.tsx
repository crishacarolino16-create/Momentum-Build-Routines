import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  style?: ViewStyle;
}

export function GradientHeader({ title, subtitle, right, style }: GradientHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 67 : insets.top;

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.navyDeep,
          paddingTop: topPad + 12,
          paddingBottom: 16,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" }]}>
              {subtitle}
            </Text>
          )}
        </View>
        {right && <View style={styles.right}>{right}</View>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  right: {},
});

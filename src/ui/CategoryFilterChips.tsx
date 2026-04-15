import React from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import {
  CATEGORY_FILTER_TABS,
  getCategoryAccentColor,
} from "../config/practiceSections";
import { useTheme } from "../theme/theme";

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Color for the “All” chip when selected */
  allAccentColor: string;
};

/** Fixed height/width floor so active state and label length never shift layout. */
export function CategoryFilterChips({
  value,
  onChange,
  allAccentColor,
}: Props) {
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRow}
    >
      {CATEGORY_FILTER_TABS.map((tab) => {
        const active = value === tab.value;
        const accent =
          tab.value === "all" ? allAccentColor : getCategoryAccentColor(tab.value);

        return (
          <Pressable
            key={tab.value}
            onPress={() => onChange(tab.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: active ? accent : colors.surface,
                borderColor: active ? accent : colors.border,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.chipText,
                { color: active ? "#fff" : colors.muted },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const CHIP_H = 40;
const CHIP_MIN_W = 108;

const styles = StyleSheet.create({
  chipRow: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 8,
    alignItems: "center",
  },
  chip: {
    height: CHIP_H,
    minWidth: CHIP_MIN_W,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
});

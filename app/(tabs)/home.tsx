import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GradientBackdrop } from "../../src/ui/GradientBackdrop";
import { HeroCard } from "../../src/ui/HeroCard";
import { QuickActionGrid } from "../../src/ui/QuickActionGrid";
import { Screen } from "../../src/ui/Screen";
import { useTheme } from "../../src/theme/theme";

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <GradientBackdrop />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 20, paddingBottom: 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* App name */}
        <Text style={[styles.appBar, { color: colors.primary }]}>Adapt</Text>

        <HeroCard />

        <View style={{ gap: 6 }}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Quick actions
          </Text>
          <QuickActionGrid />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    gap: 24,
  },
  appBar: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  sectionLabel: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.4,
    marginBottom: 4,
  },
});

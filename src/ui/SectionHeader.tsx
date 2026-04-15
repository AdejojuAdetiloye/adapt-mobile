import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "../theme/theme";

interface Props {
  title: string;
  subtitle?: string;
  /** Compact variant for nested sections */
  small?: boolean;
}

export function SectionHeader({ title, subtitle, small }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: small ? 3 : 5 }}>
      <Text
        style={[
          small ? styles.titleSm : styles.title,
          { color: colors.text },
        ]}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[
            small ? styles.subtitleSm : styles.subtitle,
            { color: colors.muted },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.7,
    lineHeight: 36,
  },
  titleSm: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  subtitleSm: {
    fontSize: 12.5,
    fontWeight: "500",
    lineHeight: 18,
  },
});

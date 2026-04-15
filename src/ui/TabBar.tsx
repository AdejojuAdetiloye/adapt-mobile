import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../theme/theme";

type RouteIcons = {
  outline: keyof typeof Ionicons.glyphMap;
  filled: keyof typeof Ionicons.glyphMap;
};

const ROUTE_ICONS: Record<string, RouteIcons> = {
  home:       { outline: "home-outline",    filled: "home"      },
  resources:  { outline: "library-outline", filled: "library"   },
  practice:   { outline: "school-outline",  filled: "school"    },
  courses:    { outline: "albums-outline",  filled: "albums"    },
  "ai-tutor": { outline: "sparkles-outline",filled: "sparkles"  },
  profile:    { outline: "person-outline",  filled: "person"    },
};

const ROUTE_LABELS: Record<string, string> = {
  home: "Home",
  resources: "Resources",
  practice: "Practice",
  courses: "Courses",
  "ai-tutor": "AI Tutor",
  profile: "Profile",
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const barBg = isDark
    ? "rgba(13,13,19,0.97)"
    : "rgba(255,255,255,0.97)";

  return (
    <View
      style={[
        styles.outer,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            backgroundColor: barBg,
            borderColor: isDark
              ? "rgba(255,255,255,0.06)"
              : "rgba(0,0,0,0.06)",
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: isDark ? 0.5 : 0.08,
            shadowRadius: 16,
            elevation: 16,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const icons =
            ROUTE_ICONS[route.name] ?? {
              outline: "ellipse-outline",
              filled: "ellipse",
            };
          const label =
            ROUTE_LABELS[route.name] ??
            descriptors[route.key].options.title ??
            route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
              style={styles.item}
            >
              {/* Pill highlight behind icon */}
              <MotiView
                animate={{
                  backgroundColor: isFocused
                    ? isDark
                      ? "rgba(247,201,72,0.15)"
                      : "rgba(245,158,11,0.12)"
                    : "transparent",
                  scaleX: isFocused ? 1 : 0.6,
                  scaleY: isFocused ? 1 : 0.6,
                  opacity: isFocused ? 1 : 0,
                }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                style={styles.pill}
              />

              <Ionicons
                name={isFocused ? icons.filled : icons.outline}
                size={21}
                color={isFocused ? colors.primary : colors.muted}
              />

              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color: isFocused ? colors.primary : colors.muted,
                    fontWeight: isFocused ? "800" : "600",
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: "transparent",
    paddingHorizontal: 10,
    paddingTop: 4,
  },
  bar: {
    flexDirection: "row",
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 6,
    paddingHorizontal: 2,
    overflow: "hidden",
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 5,
    gap: 3,
    minHeight: 52,
    position: "relative",
  },
  pill: {
    position: "absolute",
    top: 2,
    width: 42,
    height: 30,
    borderRadius: 12,
  },
  label: {
    fontSize: 9.5,
    letterSpacing: -0.1,
    textAlign: "center",
  },
});

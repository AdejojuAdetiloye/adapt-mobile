import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "../../theme/theme";

export function AuthField({
  icon,
  value,
  onChangeText,
  placeholder,
  secure,
  secureVisible,
  onToggleSecureVisible,
  keyboardType,
  autoCapitalize,
  editable = true,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (s: string) => void;
  placeholder: string;
  secure?: boolean;
  secureVisible?: boolean;
  onToggleSecureVisible?: () => void;
  keyboardType?: "email-address" | "default";
  autoCapitalize?: "none" | "words";
  editable?: boolean;
}) {
  const { colors, isDark } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(13,13,18,0.04)",
          borderColor: focused ? `${colors.primary}88` : colors.border,
          borderWidth: focused ? 1.5 : StyleSheet.hairlineWidth,
          opacity: editable ? 1 : 0.65,
        },
      ]}
    >
      <View
        style={[
          styles.fieldIconBox,
          {
            backgroundColor: focused
              ? `${colors.primary}18`
              : isDark
                ? "rgba(255,255,255,0.07)"
                : "rgba(13,13,18,0.06)",
          },
        ]}
      >
        <Ionicons name={icon} size={16} color={focused ? colors.primary : colors.muted} />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secure ? !secureVisible : false}
        autoCapitalize={autoCapitalize ?? "none"}
        autoCorrect={false}
        keyboardType={keyboardType ?? "default"}
        editable={editable}
        style={[styles.fieldInput, { color: colors.text }]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {secure ? (
        <Pressable onPress={onToggleSecureVisible} hitSlop={12}>
          <Ionicons name={secureVisible ? "eye-off-outline" : "eye-outline"} size={19} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: 54,
    borderRadius: 18,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fieldIconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldInput: { flex: 1, fontSize: 15, fontWeight: "500" },
});

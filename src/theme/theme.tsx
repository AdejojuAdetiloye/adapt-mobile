import React, { createContext, ReactNode, useContext } from "react";
import { useColorScheme } from "react-native";

export type Theme = {
  isDark: boolean;
  colors: {
    /** Page background */
    bg: string;
    /** Elevated card surface */
    surface: string;
    /** More elevated surface (modals, tooltips) */
    surface2: string;
    text: string;
    muted: string;
    /** Subtle dividers / input outlines — use very sparingly */
    border: string;
    primary: string;
    primary2: string;
    success: string;
    danger: string;
    warning: string;
    /** Shadow tint */
    shadow: string;
    /** Tinted glass overlay */
    glass: string;
  };
};

export const DarkTheme: Theme = {
  isDark: true,
  colors: {
    bg:       "#0B0B0F",
    surface:  "#16161D",
    surface2: "#1E1E28",
    text:     "#EFEFF4",
    muted:    "rgba(239,239,244,0.45)",
    border:   "rgba(255,255,255,0.07)",
    primary:  "#F7C948",
    primary2: "#8B5CF6",
    success:  "#22C55E",
    danger:   "#F43F5E",
    warning:  "#FB923C",
    shadow:   "#000",
    glass:    "rgba(255,255,255,0.05)",
  },
};

export const LightTheme: Theme = {
  isDark: false,
  colors: {
    bg:       "#F2F2F7",
    surface:  "#FFFFFF",
    surface2: "#FFFFFF",
    text:     "#0D0D12",
    muted:    "rgba(13,13,18,0.46)",
    border:   "rgba(13,13,18,0.09)",
    primary:  "#F59E0B",
    primary2: "#7C3AED",
    success:  "#16A34A",
    danger:   "#E11D48",
    warning:  "#EA580C",
    shadow:   "#8E8E93",
    glass:    "rgba(13,13,18,0.04)",
  },
};


// ── Shadow presets ──────────────────────────────────────────────────────────

export function cardShadow(shadow: string, isDark: boolean) {
  return {
    shadowColor: shadow,
    shadowOffset: { width: 0, height: isDark ? 6 : 3 },
    shadowOpacity: isDark ? 0.45 : 0.10,
    shadowRadius: isDark ? 20 : 12,
    elevation: isDark ? 10 : 4,
  };
}

export function shallowShadow(shadow: string, isDark: boolean) {
  return {
    shadowColor: shadow,
    shadowOffset: { width: 0, height: isDark ? 3 : 1 },
    shadowOpacity: isDark ? 0.35 : 0.07,
    shadowRadius: isDark ? 10 : 6,
    elevation: isDark ? 5 : 2,
  };
}

// ── Context ─────────────────────────────────────────────────────────────────

const ThemeCtx = createContext<Theme>(DarkTheme);

export function ThemeProvider({
  theme,
  children,
}: {
  theme: Theme;
  children: ReactNode;
}) {
  return <ThemeCtx.Provider value={theme}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  return useContext(ThemeCtx);
}

export function useSystemTheme() {
  return useColorScheme() === "dark" ? "dark" : "light";
}

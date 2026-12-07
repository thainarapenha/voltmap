import "@/theme/global.css"

import { Platform } from "react-native"

export const Palette = {
  primary: "#0E6853",
  secondary: "#139373",
  surface: "#E8F4F2",
  text: "#101010",
  textMuted: "#28272A",
} as const

const theme = {
  colors: {
    primary: Palette.primary,
    secondary: Palette.secondary,
    background: Palette.text,
    surface: Palette.textMuted,
    text: Palette.surface,
    muted: Palette.textMuted,
  },
}

export default theme

export const Colors = {
  light: {
    text: Palette.text,
    background: Palette.surface,
    backgroundElement: Palette.surface,
    backgroundSelected: Palette.secondary,
    textSecondary: Palette.textMuted,
  },
  dark: {
    text: Palette.surface,
    background: Palette.text,
    backgroundElement: Palette.textMuted,
    backgroundSelected: Palette.primary,
    textSecondary: Palette.surface,
  },
} as const

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "var(--font-display)",
    serif: "var(--font-serif)",
    rounded: "var(--font-rounded)",
    mono: "var(--font-mono)",
  },
})

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const

export const MaxContentWidth = 800

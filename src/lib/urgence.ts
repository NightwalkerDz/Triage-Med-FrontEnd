import type { UrgencyLevel, UrgencyTheme } from "./types";

export interface UrgencyStyle {
  label: string;
  emoji: string;
  badge: string;
  panel: string;
  border: string;
  text: string;
  titleClass: string;
  container: string;
  checkbox: string;
}

const THEME_STYLES: Record<UrgencyTheme, Omit<UrgencyStyle, "label" | "emoji">> = {
  red: {
    badge: "bg-red-100 text-black border border-red-300",
    panel: "bg-red-50 border-red-300",
    border: "border-red-400",
    text: "text-red-800",
    titleClass: "text-red-800",
    container: "border-red-200 bg-red-50/50",
    checkbox: "accent-red-600",
  },
  orange: {
    badge: "bg-orange-100 text-black border border-orange-300",
    panel: "bg-orange-50 border-orange-300",
    border: "border-orange-400",
    text: "text-orange-800",
    titleClass: "text-orange-800",
    container: "border-orange-200 bg-orange-50/50",
    checkbox: "accent-orange-500",
  },
  emerald: {
    badge: "bg-emerald-100 text-black border border-emerald-300",
    panel: "bg-emerald-50 border-emerald-300",
    border: "border-emerald-400",
    text: "text-emerald-800",
    titleClass: "text-emerald-800",
    container: "border-emerald-200 bg-emerald-50/50",
    checkbox: "accent-emerald-600",
  },
  blue: {
    badge: "bg-blue-100 text-black border border-blue-300",
    panel: "bg-blue-50 border-blue-300",
    border: "border-blue-400",
    text: "text-blue-800",
    titleClass: "text-blue-800",
    container: "border-blue-200 bg-blue-50/50",
    checkbox: "accent-blue-600",
  },
  purple: {
    badge: "bg-purple-100 text-black border border-purple-300",
    panel: "bg-purple-50 border-purple-300",
    border: "border-purple-400",
    text: "text-purple-800",
    titleClass: "text-purple-800",
    container: "border-purple-200 bg-purple-50/50",
    checkbox: "accent-purple-600",
  },
  slate: {
    badge: "bg-slate-100 text-black border border-slate-300",
    panel: "bg-slate-50 border-slate-300",
    border: "border-slate-400",
    text: "text-slate-800",
    titleClass: "text-slate-800",
    container: "border-slate-200 bg-slate-50/50",
    checkbox: "accent-slate-600",
  },
};

const FALLBACK_STYLE = THEME_STYLES.slate;

export function getUrgencyStyle(level?: UrgencyLevel | null): UrgencyStyle {
  if (!level) {
    return {
      label: "Inconnu",
      emoji: "⚪",
      ...FALLBACK_STYLE,
    };
  }

  const theme = THEME_STYLES[level.theme] ?? FALLBACK_STYLE;

  return {
    label: level.label.toUpperCase(),
    emoji: level.emoji,
    ...theme,
  };
}

export function buildLevelsMap(
  levels: UrgencyLevel[]
): Record<string, UrgencyLevel> {
  return Object.fromEntries(levels.map((l) => [l.code, l]));
}

export function formatHeure(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const THEME_OPTIONS: { value: UrgencyTheme; label: string }[] = [
  { value: "red", label: "Rouge" },
  { value: "orange", label: "Orange" },
  { value: "emerald", label: "Vert" },
  { value: "blue", label: "Bleu" },
  { value: "purple", label: "Violet" },
  { value: "slate", label: "Gris" },
];

export const URGENCY_EMOJIS = [
  "🔴", "🟠", "🟡", "🟢", "🔵", "🟣", "⚪",
  "🚨", "🆘", "⛑️", "🩺", "🏥", "💉", "🩸",
  "❤️", "🫀", "🫁", "🧠", "🔥", "⚡", "⏰",
  "🤒", "🤕", "😷", "✅", "📋", "🔔", "⚠️",
];

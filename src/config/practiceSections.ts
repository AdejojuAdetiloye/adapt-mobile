export const BOARD_CATEGORIES = ["waec", "neco", "gce", "jamb"] as const;
export const COWBELL_CATEGORIES = ["cowbell-local", "cowbell-international"] as const;
export const OLYMPIAD_CATEGORIES = [
  "olympiad-math",
  "olympiad-physics",
  "olympiad-chemistry",
  "olympiad-biology",
] as const;

export type BoardCategory = (typeof BOARD_CATEGORIES)[number];
export type CowbellCategory = (typeof COWBELL_CATEGORIES)[number];
export type OlympiadCategory = (typeof OLYMPIAD_CATEGORIES)[number];
export type SubjectCategory = BoardCategory | CowbellCategory | OlympiadCategory;

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    waec: "WAEC",
    neco: "NECO",
    gce: "GCE",
    jamb: "JAMB",
    "cowbell-local": "Cowbell (Local)",
    "cowbell-international": "Cowbell (International)",
    "olympiad-math": "Olympiad – Math",
    "olympiad-physics": "Olympiad – Physics",
    "olympiad-chemistry": "Olympiad – Chemistry",
    "olympiad-biology": "Olympiad – Biology",
  };
  return labels[category?.toLowerCase()] ?? category?.toUpperCase() ?? "";
}

export function getSectionGroup(category: string): string {
  const c = category?.toLowerCase() ?? "";
  if ((BOARD_CATEGORIES as readonly string[]).includes(c)) return "Board Exams";
  if ((COWBELL_CATEGORIES as readonly string[]).includes(c)) return "Cowbell Pedia";
  if ((OLYMPIAD_CATEGORIES as readonly string[]).includes(c)) return "Olympiad";
  return "Other";
}

export const CATEGORY_FILTER_TABS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "waec", label: "WAEC" },
  { value: "neco", label: "NECO" },
  { value: "gce", label: "GCE" },
  { value: "jamb", label: "JAMB" },
  { value: "cowbell-local", label: "Cowbell" },
  { value: "olympiad-math", label: "Olympiad" },
];

/** Accent for filter chips and subject rows (boards + legacy buckets). */
const CATEGORY_ACCENT_COLORS: Record<string, string> = {
  waec: "#3B82F6",
  neco: "#EC4899",
  gce: "#10B981",
  jamb: "#8B5CF6",
  "cowbell-local": "#F59E0B",
  "olympiad-math": "#6366F1",
  science: "#3B82F6",
  arts: "#EC4899",
  commercial: "#10B981",
  general: "#8B5CF6",
  technology: "#F59E0B",
  default: "#6B7280",
};

export function getCategoryAccentColor(category: string): string {
  const k = category?.toLowerCase() ?? "";
  return CATEGORY_ACCENT_COLORS[k] ?? CATEGORY_ACCENT_COLORS.default;
}

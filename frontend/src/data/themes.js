export const THEME_OPTIONS = [
  {
    id: "light-sky",
    name: "Sky Light",
    preview: "#e0f2fe",
    accent: "#0ea5e9"
  },
  {
    id: "light-mint",
    name: "Mint Sage",
    preview: "#d1fae5",
    accent: "#10b981"
  },
  {
    id: "light-lavender",
    name: "Lavender",
    preview: "#ede9fe",
    accent: "#8b5cf6"
  },
  {
    id: "light-warm",
    name: "Warm Cream",
    preview: "#fef3c7",
    accent: "#d97706"
  },
  {
    id: "dark-cosmic",
    name: "Cosmic Dark",
    preview: "#0b1226",
    accent: "#38bdf8"
  },
  {
    id: "dark-emerald",
    name: "Emerald Night",
    preview: "#061a19",
    accent: "#2dd4bf"
  }
];

const STORAGE_KEY = "edubot_theme";

export function getSavedTheme() {
  return localStorage.getItem(STORAGE_KEY) || "light-sky";
}

export function applyTheme(themeId) {
  const valid = THEME_OPTIONS.some((t) => t.id === themeId) ? themeId : "light-sky";
  document.documentElement.setAttribute("data-theme", valid);
  localStorage.setItem(STORAGE_KEY, valid);
  return valid;
}

export function initTheme() {
  return applyTheme(getSavedTheme());
}

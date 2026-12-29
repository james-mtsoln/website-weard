export const normalizeTranslationKey = (value) => String(value || "").replace(/\s+/g, " ").trim();

export function translateWithMap(value, text = {}) {
  if (typeof value !== "string") return value;
  return text[normalizeTranslationKey(value)] || value;
}

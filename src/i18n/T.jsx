"use client";

import React, { createContext, useCallback, useContext, useMemo } from "react";
import { useMessages } from "next-intl";
import { translateWithMap } from "./translate.js";

const EMPTY_TEXT = {};
const TranslationContext = createContext({ text: EMPTY_TEXT });

export function TranslationProvider({ children }) {
  const messages = useMessages();
  const text = messages.text || EMPTY_TEXT;
  const value = useMemo(() => ({ text }), [text]);
  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}

// Every translated string remains ordinary SSR text: T renders no wrapper DOM.
export function T({ children, text }) {
  const { text: translations } = useContext(TranslationContext);
  const value = text !== undefined ? text : children;
  return translateWithMap(value, translations);
}

export function useText() {
  const { text } = useContext(TranslationContext);
  return useCallback((value, replacements = {}) => {
    let translated = translateWithMap(value, text);
    for (const [key, replacement] of Object.entries(replacements)) {
      translated = translated
        .replaceAll(`\${${key}}`, String(replacement))
        .replaceAll(`{${key}}`, String(replacement));
    }
    return translated;
  }, [text]);
}

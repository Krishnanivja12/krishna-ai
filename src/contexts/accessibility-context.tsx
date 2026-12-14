"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  useSyncExternalStore,
} from "react";

// ─── Types ───────────────────────────────────────────────────
interface AccessibilityState {
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
}

interface AccessibilityContextValue extends AccessibilityState {
  toggleReducedMotion: () => void;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  lowPerformance: boolean;
}

const STORAGE_KEY = "a11y-settings";

const defaults: AccessibilityState = {
  reducedMotion: false,
  highContrast: false,
  largeText: false,
};

// ─── Context ─────────────────────────────────────────────────
const AccessibilityContext = createContext<AccessibilityContextValue>({
  ...defaults,
  lowPerformance: false,
  toggleReducedMotion: () => {},
  toggleHighContrast: () => {},
  toggleLargeText: () => {},
});

// ─── Hook ────────────────────────────────────────────────────
export function useAccessibility() {
  return useContext(AccessibilityContext);
}

const listeners = new Set<() => void>();
let fallbackRaw = "";

function readSnapshot(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? fallbackRaw;
  } catch {
    return fallbackRaw;
  }
}

function subscribeStorage(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function writeSnapshot(next: AccessibilityState) {
  const raw = JSON.stringify(next);
  fallbackRaw = raw;
  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // ignore storage quota/privacy errors
  }
  listeners.forEach((fn) => fn());
}

function parseSnapshot(raw: string): AccessibilityState {
  if (!raw) return defaults;
  try {
    return { ...defaults, ...(JSON.parse(raw) as Partial<AccessibilityState>) };
  } catch {
    return defaults;
  }
}

// ─── Provider ────────────────────────────────────────────────
export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const rawState = useSyncExternalStore(subscribeStorage, readSnapshot, () => "");
  const state = useMemo(() => parseSnapshot(rawState), [rawState]);

  // Detect low-performance devices: mobile (touch+small screen) OR low CPU cores
  const [lowPerformance, setLowPerformance] = useState(false)

  useEffect(() => {
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches
    const isSmallScreen = window.innerWidth < 768
    const lowCores = (navigator.hardwareConcurrency || 8) <= 4
    const isMobileOS = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

    // Use setTimeout to avoid synchronous setState in effect
    setTimeout(() => {
      setLowPerformance((isTouchDevice && isSmallScreen) || lowCores || isMobileOS)
    }, 0)
  }, [])

  // Apply CSS classes to <html> element
  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("a11y-reduced-motion", state.reducedMotion);
    root.classList.toggle("a11y-high-contrast", state.highContrast);
    root.classList.toggle("a11y-large-text", state.largeText);
    root.classList.toggle("low-performance", state.reducedMotion || lowPerformance);
  }, [state, lowPerformance]);

  const toggleSetting = useCallback(
    (key: keyof AccessibilityState) => {
      const current = parseSnapshot(readSnapshot());
      writeSnapshot({ ...current, [key]: !current[key] });
    },
    [],
  );

  const toggleReducedMotion = useCallback(
    () => toggleSetting("reducedMotion"),
    [toggleSetting],
  );
  const toggleHighContrast = useCallback(
    () => toggleSetting("highContrast"),
    [toggleSetting],
  );
  const toggleLargeText = useCallback(
    () => toggleSetting("largeText"),
    [toggleSetting],
  );

  return (
    <AccessibilityContext.Provider
      value={{
        ...state,
        toggleReducedMotion,
        toggleHighContrast,
        toggleLargeText,
        lowPerformance,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "de-lab-theme";

function applyThemeWithoutTransition(nextDark: boolean) {
  const root = document.documentElement;
  root.classList.add("disable-transitions");
  root.classList.toggle("dark", nextDark);
  // Force style flush before restoring transitions on the next frame
  void window.getComputedStyle(root).opacity;
  requestAnimationFrame(() => {
    root.classList.remove("disable-transitions");
  });
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    applyThemeWithoutTransition(nextDark);
    try {
      localStorage.setItem(STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // ignore storage restrictions
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="craft-ghost hit-expand inline-flex h-7 w-7 items-center justify-center rounded-[7px]"
    >
      <span
        className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center"
        aria-hidden="true"
      >
        <Sun
          strokeWidth={1.75}
          className={`icon-swap h-3.5 w-3.5 ${
            isDark ? "icon-swap-visible" : "icon-swap-hidden"
          }`}
        />
        <Moon
          strokeWidth={1.75}
          className={`icon-swap absolute h-3.5 w-3.5 ${
            isDark ? "icon-swap-hidden" : "icon-swap-visible"
          }`}
        />
      </span>
    </button>
  );
}

"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { Platform } from "react-native";

type ColorScheme = "light" | "dark";

interface ThemeContextValue {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  colorScheme: "dark",
  setColorScheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * ThemeProvider — forces dark mode for WanderList.
 * All colors are dark-only, so we always return "dark".
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  useEffect(() => {
    if (Platform.OS === "web") {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        colorScheme: "dark",
        setColorScheme: () => {},
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

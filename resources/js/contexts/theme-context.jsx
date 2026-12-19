import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext(undefined);
export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState("light");
  const [theme, setTheme] = useState("light");
  const [isInitialized, setIsInitialized] = useState(false);
  useEffect(() => {
    const savedMode = localStorage.getItem("theme-mode");
    const legacySavedTheme = localStorage.getItem("theme");
    const initialMode = savedMode || legacySavedTheme || "light";
    setThemeModeState(initialMode);
    setIsInitialized(true);
  }, []);
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem("theme-mode", themeMode);
    if (themeMode === "auto") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => {
        const resolved = mediaQuery.matches ? "dark" : "light";
        setTheme(resolved);
      };
      handleChange();
      mediaQuery.addEventListener("change", handleChange);
      return () => {
        mediaQuery.removeEventListener("change", handleChange);
      };
    } else {
      setTheme(themeMode);
    }
  }, [themeMode, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("theme", theme);
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
        document.documentElement.setAttribute("data-color-scheme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        document.documentElement.setAttribute("data-color-scheme", "light");
      }
    }
  }, [theme, isInitialized]);
  const setThemeMode = (mode) => {
    setThemeModeState(mode);
  };
  const toggleTheme = () => {
    setThemeModeState(() => {
      const currentResolved = theme;
      return currentResolved === "light" ? "dark" : "light";
    });
  };
  return (
    <ThemeContext.Provider
      value={{ theme, themeMode, setThemeMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

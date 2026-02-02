// Theme Context - Manages dark/light mode
import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Light theme colors
export const lightTheme = {
  mode: "light",
  colors: {
    primary: {
      main: "#1E3A5F",
      light: "#2E5A8F",
      dark: "#0F1F35",
      contrast: "#FFFFFF",
    },
    secondary: {
      main: "#4A90D9",
      light: "#7AB5E8",
      dark: "#2E6DB8",
      contrast: "#FFFFFF",
    },
    accent: {
      gold: "#D4A84B",
      orange: "#F5A623",
      green: "#4CAF50",
      red: "#E74C3C",
    },
    background: {
      primary: "#F8FAFC",
      secondary: "#FFFFFF",
      tertiary: "#E2E8F0",
      card: "#FFFFFF",
    },
    text: {
      primary: "#1E293B",
      secondary: "#475569",
      tertiary: "#94A3B8",
      inverse: "#FFFFFF",
    },
    border: "#E2E8F0",
    divider: "#E2E8F0",
    shadow: "rgba(0, 0, 0, 0.1)",
  },
};

// Dark theme colors
export const darkTheme = {
  mode: "dark",
  colors: {
    primary: {
      main: "#4A90D9",
      light: "#7AB5E8",
      dark: "#2E6DB8",
      contrast: "#FFFFFF",
    },
    secondary: {
      main: "#7AB5E8",
      light: "#A5D0F5",
      dark: "#4A90D9",
      contrast: "#0F172A",
    },
    accent: {
      gold: "#F5C563",
      orange: "#FFB84D",
      green: "#6EE7B7",
      red: "#F87171",
    },
    background: {
      primary: "#0F172A",
      secondary: "#1E293B",
      tertiary: "#334155",
      card: "#1E293B",
    },
    text: {
      primary: "#F1F5F9",
      secondary: "#CBD5E1",
      tertiary: "#64748B",
      inverse: "#0F172A",
    },
    border: "#334155",
    divider: "#334155",
    shadow: "rgba(0, 0, 0, 0.3)",
  },
};

const ThemeContext = createContext({
  theme: lightTheme,
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("@theme_mode");
      if (savedTheme !== null) {
        setIsDark(savedTheme === "dark");
      }
    } catch (error) {
      console.log("Error loading theme:", error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newMode = !isDark;
      setIsDark(newMode);
      await AsyncStorage.setItem("@theme_mode", newMode ? "dark" : "light");
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const setTheme = async (mode) => {
    try {
      const darkMode = mode === "dark";
      setIsDark(darkMode);
      await AsyncStorage.setItem("@theme_mode", mode);
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export default ThemeContext;

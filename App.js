// Main App Entry Point with all Context Providers
import React from "react";
import { StatusBar } from "expo-status-bar";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RootNavigator } from "./src/navigation";
import {
  ThemeProvider,
  useTheme,
  LanguageProvider,
  LocationProvider,
  SearchHistoryProvider,
  NotificationProvider,
} from "./src/context";

// Navigation theme that uses our theme context
const NavigationWrapper = () => {
  const { theme, isDark } = useTheme();

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    dark: isDark,
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: theme.colors.primary.main,
      background: theme.colors.background.primary,
      card: theme.colors.background.card,
      text: theme.colors.text.primary,
      border: theme.colors.border,
      notification: theme.colors.accent.red,
    },
  };

  return (
    <>
      <StatusBar
        style={isDark ? "light" : "dark"}
        backgroundColor={theme.colors.background.primary}
      />
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
};

// App with all providers
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <LocationProvider>
              <SearchHistoryProvider>
                <NotificationProvider>
                  <NavigationWrapper />
                </NotificationProvider>
              </SearchHistoryProvider>
            </LocationProvider>
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

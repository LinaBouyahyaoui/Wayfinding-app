// Main Navigation - Bottom Tab Navigator (4 tabs: Home, Map, Search, Settings)
import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context";

import { HomeScreen } from "../screens/home";
import { MapScreen } from "../screens/map";
import { SearchScreen } from "../screens/search";
import { SettingsScreen } from "../screens/settings";

const Tab = createBottomTabNavigator();

const TabBarIcon = ({ name, focused, color }) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.iconContainer,
        focused && {
          backgroundColor: theme.colors.primary.main + "15",
          borderRadius: 8,
        },
      ]}
    >
      <Ionicons
        name={focused ? name : `${name}-outline`}
        size={24}
        color={color}
      />
    </View>
  );
};

const MainNavigator = () => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: theme.colors.background.card,
            shadowColor: theme.colors.shadow,
            height: isTablet ? 100 : 85,
            paddingBottom: isTablet ? 24 : 20,
          },
        ],
        tabBarActiveTintColor: theme.colors.primary.main,
        tabBarInactiveTintColor: theme.colors.text.tertiary,
        tabBarLabelStyle: [styles.tabLabel, { fontSize: isTablet ? 13 : 11 }],
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="home" focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MapTab"
        component={MapScreen}
        options={{
          tabBarLabel: "Map",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="map" focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
        options={{
          tabBarLabel: "Search",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="search" focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          tabBarLabel: "Settings",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="settings" focused={focused} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 0,
    paddingTop: 8,
    elevation: 8,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  tabLabel: {
    fontWeight: "600",
    marginTop: 2,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 32,
  },
});

export default MainNavigator;

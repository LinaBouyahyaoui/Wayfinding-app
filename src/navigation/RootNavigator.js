// Root Navigator with Stack
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainNavigator from "./MainNavigator";
import { Colors } from "../constants/colors";

const Stack = createNativeStackNavigator();

// Placeholder for detail screens
const LocationDetailScreen = () => null; // Will be implemented

const RootNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background.primary },
      }}
    >
      <Stack.Screen name="Main" component={MainNavigator} />
      <Stack.Screen
        name="LocationDetail"
        component={LocationDetailScreen}
        options={{
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;

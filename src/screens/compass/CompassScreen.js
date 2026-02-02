// Compass Screen - Main navigation compass interface
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { Compass } from "../../components/compass";
import { Button } from "../../components/common";
import { Colors } from "../../constants/colors";
import { Spacing, BorderRadius, Shadows } from "../../constants/spacing";
import { TextStyles } from "../../constants/typography";

const CompassScreen = ({ navigation, route }) => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(
    route.params?.destination || null,
  );

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      setErrorMsg("Could not get your location");
    }
  };

  const handleSelectDestination = () => {
    navigation.navigate("SearchTab", { returnToCompass: true });
  };

  const handleClearDestination = () => {
    setSelectedDestination(null);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.background.primary, Colors.neutral.white]}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Campus Compass</Text>
            <Text style={styles.subtitle}>
              {selectedDestination
                ? "Following direction to destination"
                : "Select a destination to navigate"}
            </Text>
          </View>

          {/* Compass */}
          <View style={styles.compassContainer}>
            <Compass
              targetDirection={selectedDestination?.bearing}
              targetName={selectedDestination?.name}
              showTarget={!!selectedDestination}
            />
          </View>

          {/* Location Status */}
          {location && (
            <View style={styles.locationBadge}>
              <Ionicons
                name="location"
                size={16}
                color={Colors.semantic.success}
              />
              <Text style={styles.locationText}>Location active</Text>
            </View>
          )}

          {errorMsg && (
            <View style={styles.errorBadge}>
              <Ionicons
                name="warning"
                size={16}
                color={Colors.semantic.error}
              />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* Destination Card */}
          <View style={styles.bottomSection}>
            {selectedDestination ? (
              <View style={styles.destinationCard}>
                <View style={styles.destinationInfo}>
                  <View style={styles.destinationIcon}>
                    <Ionicons
                      name="location"
                      size={24}
                      color={Colors.primary.main}
                    />
                  </View>
                  <View style={styles.destinationText}>
                    <Text style={styles.destinationLabel}>Navigating to</Text>
                    <Text style={styles.destinationName}>
                      {selectedDestination.name}
                    </Text>
                    {selectedDestination.distance && (
                      <Text style={styles.destinationDistance}>
                        {selectedDestination.distance} away
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.destinationActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleClearDestination}
                  >
                    <Ionicons
                      name="close-circle"
                      size={24}
                      color={Colors.neutral.mediumGray}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.noDestinationCard}>
                <Ionicons
                  name="compass-outline"
                  size={48}
                  color={Colors.neutral.mediumGray}
                />
                <Text style={styles.noDestinationText}>
                  No destination selected
                </Text>
                <Text style={styles.noDestinationHint}>
                  Search for a building or room to start navigation
                </Text>
              </View>
            )}

            <Button
              title={
                selectedDestination
                  ? "Change Destination"
                  : "Select Destination"
              }
              onPress={handleSelectDestination}
              variant="primary"
              fullWidth
              icon={
                <Ionicons
                  name="search"
                  size={20}
                  color={Colors.neutral.white}
                />
              }
              style={styles.selectButton}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.xl,
  },
  title: {
    ...TextStyles.h2,
    color: Colors.text.primary,
  },
  subtitle: {
    ...TextStyles.body,
    color: Colors.text.secondary,
    marginTop: Spacing.sm,
    textAlign: "center",
  },
  compassContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl,
  },
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: Colors.semantic.success + "15",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  locationText: {
    ...TextStyles.caption,
    color: Colors.semantic.success,
    marginLeft: Spacing.xs,
    fontWeight: "600",
  },
  errorBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: Colors.semantic.error + "15",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  errorText: {
    ...TextStyles.caption,
    color: Colors.semantic.error,
    marginLeft: Spacing.xs,
  },
  bottomSection: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.xl,
  },
  destinationCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.neutral.white,
    padding: Spacing.base,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.base,
    ...Shadows.lg,
  },
  destinationInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  destinationIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary.main + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  destinationText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  destinationLabel: {
    ...TextStyles.caption,
    color: Colors.text.tertiary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  destinationName: {
    ...TextStyles.h5,
    color: Colors.text.primary,
    marginTop: 2,
  },
  destinationDistance: {
    ...TextStyles.caption,
    color: Colors.secondary.main,
    marginTop: 2,
  },
  destinationActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    padding: Spacing.sm,
  },
  noDestinationCard: {
    alignItems: "center",
    backgroundColor: Colors.neutral.white,
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.base,
    ...Shadows.md,
  },
  noDestinationText: {
    ...TextStyles.h5,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  noDestinationHint: {
    ...TextStyles.bodySmall,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  selectButton: {
    marginTop: Spacing.sm,
  },
});

export default CompassScreen;

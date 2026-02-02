// Home Screen - Main landing page with quick actions and campus info
import React, { useRef, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  useWindowDimensions,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme, useLanguage, useLocation } from "../../context";
import { LOCATIONS, CATEGORIES } from "../../data";

const HomeScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { t } = useLanguage();
  const { location, locationEnabled, calculateDistance, formatDistance } =
    useLocation();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isLandscape = width > height;

  const scrollY = useRef(new Animated.Value(0)).current;
  const [refreshing, setRefreshing] = useState(false);

  // Calculate header opacity based on scroll
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  // Count stats
  const stats = useMemo(() => {
    const buildingCount = LOCATIONS.filter(
      (l) => l.category === "academic" || l.category === "administrative",
    ).length;
    const officeCount = LOCATIONS.filter(
      (l) => l.category === "administrative" || l.category === "faculty_office",
    ).length;
    return { buildings: buildingCount, offices: officeCount };
  }, []);

  // Quick Actions
  const quickActions = [
    {
      id: "map",
      icon: "map",
      label: t("home.quickActions.viewMap"),
      color: theme.colors.primary.main,
      onPress: () => navigation.navigate("MapTab"),
    },
    {
      id: "search",
      icon: "search",
      label: t("home.quickActions.findPeople"),
      color: theme.colors.secondary.main,
      onPress: () => navigation.navigate("SearchTab"),
    },
    {
      id: "events",
      icon: "calendar",
      label: t("home.quickActions.events"),
      color: theme.colors.accent.orange,
      onPress: () => {}, // Coming soon
      comingSoon: true,
    },
    {
      id: "directions",
      icon: "navigate",
      label: t("home.quickActions.directions"),
      color: theme.colors.accent.green,
      onPress: () => navigation.navigate("MapTab"),
    },
  ];

  // Popular destinations - useful buildings for daily students
  const popularDestinations = useMemo(() => {
    const destinations = [
      LOCATIONS.find((l) => l.id === "building-15"), // Library
      LOCATIONS.find((l) => l.id === "building-1"), // Registrar/Business Office
      LOCATIONS.find((l) => l.id === "building-4"), // School of Business
      LOCATIONS.find((l) => l.id === "building-5"), // School of Humanities
      LOCATIONS.find((l) => l.id === "building-6"), // School of Science & Engineering
      LOCATIONS.find((l) => l.id === "building-3"), // Student Center / Dining
      LOCATIONS.find((l) => l.id === "building-2"), // Administration
    ].filter(Boolean);

    return destinations.map((dest) => ({
      ...dest,
      distance:
        locationEnabled && location
          ? formatDistance(
              calculateDistance(
                dest.coordinates.latitude,
                dest.coordinates.longitude,
              ),
            )
          : null,
    }));
  }, [location, locationEnabled, calculateDistance, formatDistance]);

  const styles = createStyles(theme, isTablet, isLandscape, insets);

  return (
    <View style={styles.container}>
      {/* Animated Header - Shows on scroll */}
      <Animated.View
        style={[styles.animatedHeader, { opacity: headerOpacity }]}
      >
        <LinearGradient
          colors={[theme.colors.primary.main, theme.colors.primary.light]}
          style={styles.animatedHeaderGradient}
        >
          <Text style={styles.animatedHeaderTitle}>AUI WayFinder</Text>
        </LinearGradient>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary.main}
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
      >
        {/* Hero Section with Top Bar */}
        <LinearGradient
          colors={[theme.colors.primary.main, theme.colors.primary.light]}
          style={styles.heroSection}
        >
          <View style={styles.heroContent}>
            <Text style={styles.greeting}>{t("home.greeting")}</Text>
            <Text style={styles.title}>AUI WayFinder</Text>
            <Text style={styles.subtitle}>{t("home.subtitle")}</Text>

            {/* Where are you going? Search Field */}
            <TouchableOpacity
              style={styles.searchDestinationField}
              onPress={() => navigation.navigate("SearchTab")}
              activeOpacity={0.9}
            >
              <View style={styles.searchFieldIcon}>
                <Ionicons
                  name="search"
                  size={20}
                  color={theme.colors.primary.main}
                />
              </View>
              <Text style={styles.searchFieldPlaceholder}>
                {t("home.whereAreYouGoing") || "Where are you going?"}
              </Text>
              <Ionicons
                name="arrow-forward-circle"
                size={24}
                color={theme.colors.primary.main + "80"}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.heroCurve} />
        </LinearGradient>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t("home.quickActions.title")}
            </Text>
            <View style={styles.quickActionsGrid}>
              {quickActions.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  style={[
                    styles.quickActionCard,
                    action.comingSoon && styles.quickActionCardDisabled,
                  ]}
                  onPress={action.onPress}
                  activeOpacity={action.comingSoon ? 1 : 0.7}
                  disabled={action.comingSoon}
                >
                  <View
                    style={[
                      styles.quickActionIcon,
                      { backgroundColor: action.color + "15" },
                    ]}
                  >
                    <Ionicons
                      name={action.icon}
                      size={isTablet ? 28 : 24}
                      color={action.color}
                    />
                  </View>
                  <Text style={styles.quickActionLabel}>{action.label}</Text>
                  {action.comingSoon && (
                    <View style={styles.comingSoonBadge}>
                      <Text style={styles.comingSoonText}>
                        {t("common.comingSoon")}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Campus Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("home.campusOverview")}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.buildings}</Text>
                <Text style={styles.statLabel}>
                  {t("home.stats.buildings")}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.offices}</Text>
                <Text style={styles.statLabel}>{t("home.stats.offices")}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>68</Text>
                <Text style={styles.statLabel}>
                  {t("home.stats.locations")}
                </Text>
              </View>
            </View>
          </View>

          {/* Popular Destinations */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {t("home.popularDestinations")}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate("MapTab")}>
                <Text style={styles.seeAllText}>{t("common.seeAll")}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.destinationsGrid}>
              {popularDestinations.map((dest) => (
                <TouchableOpacity
                  key={dest.id}
                  style={styles.destinationCard}
                  onPress={() =>
                    navigation.navigate("MapTab", { locationId: dest.id })
                  }
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.destinationIcon,
                      {
                        backgroundColor:
                          CATEGORIES[dest.category]?.color + "15",
                      },
                    ]}
                  >
                    <Ionicons
                      name={CATEGORIES[dest.category]?.icon || "location"}
                      size={isTablet ? 24 : 20}
                      color={
                        CATEGORIES[dest.category]?.color ||
                        theme.colors.primary.main
                      }
                    />
                  </View>
                  <View style={styles.destinationInfo}>
                    <Text style={styles.destinationName} numberOfLines={1}>
                      {dest.name}
                    </Text>
                    {dest.distance && (
                      <Text style={styles.destinationDistance}>
                        {dest.distance}
                      </Text>
                    )}
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={theme.colors.text.tertiary}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Ready to Navigate CTA */}
          <TouchableOpacity
            style={styles.ctaCard}
            onPress={() => navigation.navigate("MapTab")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[theme.colors.primary.main, theme.colors.secondary.main]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGradient}
            >
              <View style={styles.ctaContent}>
                <Ionicons
                  name="navigate-circle"
                  size={isTablet ? 48 : 40}
                  color="#FFFFFF"
                />
                <View style={styles.ctaText}>
                  <Text style={styles.ctaTitle}>
                    {t("home.readyToNavigate")}
                  </Text>
                  <Text style={styles.ctaSubtitle}>
                    {t("home.startExploring")}
                  </Text>
                </View>
              </View>
              <Ionicons
                name="arrow-forward-circle"
                size={32}
                color="rgba(255,255,255,0.8)"
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const createStyles = (theme, isTablet, isLandscape, insets) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    animatedHeader: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
    },
    animatedHeaderGradient: {
      paddingTop: insets.top,
      paddingBottom: 12,
      paddingHorizontal: 20,
    },
    animatedHeaderTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: "#FFFFFF",
      textAlign: "center",
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    heroSection: {
      paddingTop: insets.top + 20,
      paddingBottom: 60,
      paddingHorizontal: isTablet ? 40 : 24,
      position: "relative",
    },
    heroContent: {
      alignItems: isLandscape ? "flex-start" : "center",
    },
    heroCurve: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 30,
      backgroundColor: theme.colors.background.primary,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
    },
    greeting: {
      fontSize: isTablet ? 18 : 16,
      color: "rgba(255,255,255,0.8)",
      marginBottom: 4,
    },
    title: {
      fontSize: isTablet ? 36 : 28,
      fontWeight: "800",
      color: "#FFFFFF",
      marginBottom: 8,
    },
    subtitle: {
      fontSize: isTablet ? 16 : 14,
      color: "rgba(255,255,255,0.8)",
      textAlign: isLandscape ? "left" : "center",
      marginBottom: 20,
    },
    searchDestinationField: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFFFFF",
      borderRadius: 16,
      paddingVertical: 14,
      paddingHorizontal: 16,
      marginTop: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
      width: "100%",
      maxWidth: isTablet ? 500 : "100%",
    },
    searchFieldIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.primary.main + "15",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    searchFieldPlaceholder: {
      flex: 1,
      fontSize: 15,
      color: theme.colors.text.secondary,
      fontWeight: "500",
    },
    mainContent: {
      paddingHorizontal: isTablet ? 40 : 20,
      paddingBottom: 100,
      marginTop: -20,
    },
    section: {
      marginBottom: 28,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: isTablet ? 20 : 18,
      fontWeight: "700",
      color: theme.colors.text.primary,
      marginBottom: 16,
    },
    seeAllText: {
      fontSize: 14,
      color: theme.colors.primary.main,
      fontWeight: "600",
    },
    quickActionsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: isTablet ? 16 : 12,
    },
    quickActionCard: {
      width: isTablet ? (isLandscape ? "23%" : "48%") : "48%",
      backgroundColor: theme.colors.background.card,
      borderRadius: 16,
      padding: isTablet ? 20 : 16,
      alignItems: "center",
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    quickActionCardDisabled: {
      opacity: 0.7,
    },
    quickActionIcon: {
      width: isTablet ? 56 : 48,
      height: isTablet ? 56 : 48,
      borderRadius: isTablet ? 28 : 24,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    quickActionLabel: {
      fontSize: isTablet ? 14 : 12,
      fontWeight: "600",
      color: theme.colors.text.primary,
      textAlign: "center",
    },
    comingSoonBadge: {
      position: "absolute",
      top: 8,
      right: 8,
      backgroundColor: theme.colors.accent.orange + "20",
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
    },
    comingSoonText: {
      fontSize: 9,
      fontWeight: "700",
      color: theme.colors.accent.orange,
      textTransform: "uppercase",
    },
    statsRow: {
      flexDirection: "row",
      gap: isTablet ? 16 : 12,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.background.card,
      borderRadius: 16,
      padding: isTablet ? 20 : 16,
      alignItems: "center",
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    statNumber: {
      fontSize: isTablet ? 32 : 28,
      fontWeight: "800",
      color: theme.colors.primary.main,
    },
    statLabel: {
      fontSize: isTablet ? 13 : 11,
      color: theme.colors.text.secondary,
      marginTop: 4,
      textAlign: "center",
    },
    destinationsGrid: {
      gap: 12,
    },
    destinationCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.card,
      borderRadius: 12,
      padding: isTablet ? 16 : 14,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    destinationIcon: {
      width: isTablet ? 48 : 40,
      height: isTablet ? 48 : 40,
      borderRadius: isTablet ? 24 : 20,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    destinationInfo: {
      flex: 1,
    },
    destinationName: {
      fontSize: isTablet ? 16 : 14,
      fontWeight: "600",
      color: theme.colors.text.primary,
    },
    destinationDistance: {
      fontSize: isTablet ? 13 : 11,
      color: theme.colors.text.tertiary,
      marginTop: 2,
    },
    ctaCard: {
      marginTop: 8,
      borderRadius: 20,
      overflow: "hidden",
      shadowColor: theme.colors.primary.main,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
    },
    ctaGradient: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: isTablet ? 24 : 20,
    },
    ctaContent: {
      flexDirection: "row",
      alignItems: "center",
    },
    ctaText: {
      marginLeft: 16,
    },
    ctaTitle: {
      fontSize: isTablet ? 20 : 18,
      fontWeight: "700",
      color: "#FFFFFF",
    },
    ctaSubtitle: {
      fontSize: isTablet ? 14 : 12,
      color: "rgba(255,255,255,0.8)",
      marginTop: 2,
    },
  });

export default HomeScreen;

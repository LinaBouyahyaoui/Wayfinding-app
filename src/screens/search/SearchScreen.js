// Search Screen - Unified search for people, buildings, and locations
import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SectionList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme, useLanguage, useSearchHistory } from "../../context";
import { searchPeople, PEOPLE_DATA } from "../../data/people";
import { LOCATIONS, CATEGORIES } from "../../data";

// Search types
const SEARCH_FILTERS = {
  all: { label: "All", icon: "apps" },
  people: { label: "People", icon: "people" },
  buildings: { label: "Buildings", icon: "business" },
};

const SearchScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { recentSearches, addSearch, removeSearch, clearAllSearches } =
    useSearchHistory();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isLandscape = width > height;

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);

  // Search locations/buildings
  const searchLocations = useCallback((query) => {
    if (!query || query.trim() === "") return [];
    const searchTerm = query.toLowerCase().trim();

    return LOCATIONS.filter((loc) => {
      const nameMatch = loc.name.toLowerCase().includes(searchTerm);
      const altNameMatch = loc.nameAlt?.toLowerCase().includes(searchTerm);
      const categoryMatch = loc.category.toLowerCase().includes(searchTerm);
      const descMatch = loc.description?.toLowerCase().includes(searchTerm);

      // Also match category label
      const categoryLabel =
        CATEGORIES[loc.category]?.label?.toLowerCase() || "";
      const categoryLabelMatch = categoryLabel.includes(searchTerm);

      // Match building number patterns like "building 4", "b4", "bldg 4"
      const buildingNum = loc.id
        .replace("building-", "")
        .replace("building_", "");
      const buildingMatch =
        searchTerm.includes(buildingNum) ||
        `building ${buildingNum}`.includes(searchTerm) ||
        `b${buildingNum}`.includes(searchTerm);

      return (
        nameMatch ||
        altNameMatch ||
        categoryMatch ||
        descMatch ||
        categoryLabelMatch ||
        buildingMatch
      );
    });
  }, []);

  // Combined search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return { people: [], locations: [] };

    let people = [];
    let locations = [];

    if (activeFilter === "all" || activeFilter === "people") {
      people = searchPeople(searchQuery).slice(0, 15);
    }

    if (activeFilter === "all" || activeFilter === "buildings") {
      locations = searchLocations(searchQuery);

      // Apply category filter if selected
      if (selectedCategory) {
        locations = locations.filter(
          (loc) => loc.category === selectedCategory,
        );
      }
    }

    return { people, locations };
  }, [searchQuery, activeFilter, selectedCategory, searchLocations]);

  // Has any results
  const hasResults =
    searchResults.people.length > 0 || searchResults.locations.length > 0;

  // Handle person selection
  const handleSelectPerson = useCallback(
    (person) => {
      setSelectedPerson(person);
      setShowProfileModal(true);

      addSearch({
        type: "person",
        personId: person.id,
        name: person.name,
        building: person.building,
        office: person.office,
        department: person.department,
      });
    },
    [addSearch],
  );

  // Handle location selection
  const handleSelectLocation = useCallback(
    (location) => {
      setSelectedLocation(location);
      setShowLocationModal(true);

      addSearch({
        type: "location",
        locationId: location.id,
        name: location.name,
        category: location.category,
      });
    },
    [addSearch],
  );

  // Navigate to map with building
  const handleNavigateToMap = useCallback(
    (locationId) => {
      setShowProfileModal(false);
      setShowLocationModal(false);
      navigation.navigate("MapTab", { locationId });
    },
    [navigation],
  );

  // Navigate from person to their building
  const handleNavigateToBuilding = useCallback(
    (buildingName) => {
      setShowProfileModal(false);

      const buildingLocation = LOCATIONS.find(
        (loc) =>
          loc.name.toLowerCase().includes(buildingName.toLowerCase()) ||
          loc.nameAlt?.toLowerCase().includes(buildingName.toLowerCase()) ||
          (buildingName.includes("Building") &&
            loc.id === `building_${buildingName.split(" ")[1]}`) ||
          (buildingName.includes("Building") &&
            loc.id === `building-${buildingName.split(" ")[1]}`),
      );

      if (buildingLocation) {
        navigation.navigate("MapTab", { locationId: buildingLocation.id });
      } else {
        navigation.navigate("MapTab");
      }
    },
    [navigation],
  );

  // Category filter options
  const categoryOptions = useMemo(() => {
    return Object.entries(CATEGORIES).map(([key, value]) => ({
      id: key,
      ...value,
    }));
  }, []);

  const styles = createStyles(theme, isTablet, isLandscape, insets);

  // Render search result item - Person
  const renderPersonResult = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.resultItem}
      onPress={() => handleSelectPerson(item)}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.resultAvatar,
          { backgroundColor: theme.colors.primary.main },
        ]}
      >
        <Text style={styles.resultAvatarText}>
          {item.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)}
        </Text>
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.resultSubtext} numberOfLines={1}>
          {item.department}
        </Text>
        <View style={styles.resultLocation}>
          <Ionicons
            name="location-outline"
            size={12}
            color={theme.colors.text.tertiary}
          />
          <Text style={styles.resultLocationText}>
            {item.building} {item.office ? `• ${item.office}` : ""}
          </Text>
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={theme.colors.text.tertiary}
      />
    </TouchableOpacity>
  );

  // Render search result item - Location
  const renderLocationResult = (item) => {
    const cat = CATEGORIES[item.category] || {};
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.resultItem}
        onPress={() => handleSelectLocation(item)}
        activeOpacity={0.7}
      >
        <View
          style={[styles.resultAvatar, { backgroundColor: cat.color + "20" }]}
        >
          <Ionicons
            name={cat.icon || "location"}
            size={22}
            color={cat.color || theme.colors.primary.main}
          />
        </View>
        <View style={styles.resultInfo}>
          <Text style={styles.resultName} numberOfLines={1}>
            {item.name}
          </Text>
          {item.nameAlt && (
            <Text style={styles.resultSubtext} numberOfLines={1}>
              {item.nameAlt}
            </Text>
          )}
          <View style={styles.resultLocation}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: cat.color + "15" },
              ]}
            >
              <Text style={[styles.categoryBadgeText, { color: cat.color }]}>
                {cat.label}
              </Text>
            </View>
          </View>
        </View>
        <Ionicons
          name="chevron-forward"
          size={20}
          color={theme.colors.text.tertiary}
        />
      </TouchableOpacity>
    );
  };

  // Render recent search item
  const renderRecentItem = ({ item }) => (
    <TouchableOpacity
      style={styles.recentItem}
      onPress={() => {
        if (item.type === "person") {
          const person = PEOPLE_DATA.find((p) => p.id === item.personId);
          if (person) handleSelectPerson(person);
        } else if (item.type === "location") {
          const location = LOCATIONS.find((l) => l.id === item.locationId);
          if (location) handleSelectLocation(location);
        }
      }}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.recentIcon,
          {
            backgroundColor:
              item.type === "person"
                ? theme.colors.primary.main + "15"
                : theme.colors.secondary.main + "15",
          },
        ]}
      >
        <Ionicons
          name={item.type === "person" ? "person" : "location"}
          size={18}
          color={
            item.type === "person"
              ? theme.colors.primary.main
              : theme.colors.secondary.main
          }
        />
      </View>
      <View style={styles.recentInfo}>
        <Text style={styles.recentName} numberOfLines={1}>
          {item.name}
        </Text>
        {item.building && (
          <Text style={styles.recentDetail} numberOfLines={1}>
            {item.building} {item.office ? `• ${item.office}` : ""}
          </Text>
        )}
        {item.category && (
          <Text style={styles.recentDetail} numberOfLines={1}>
            {CATEGORIES[item.category]?.label || item.category}
          </Text>
        )}
      </View>
      <TouchableOpacity
        onPress={() => removeSearch(item.id)}
        style={styles.removeButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="close" size={18} color={theme.colors.text.tertiary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>{t("search.title")}</Text>
        <Text style={styles.subtitle}>
          Search people, buildings & locations
        </Text>

        {/* Search Input */}
        <View style={styles.searchInputContainer}>
          <Ionicons
            name="search"
            size={20}
            color={theme.colors.text.tertiary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, building, office..."
            placeholderTextColor={theme.colors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="words"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={theme.colors.text.tertiary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Search Type Filters */}
        <View style={styles.filterRow}>
          {Object.entries(SEARCH_FILTERS).map(([key, filter]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.filterPill,
                activeFilter === key && styles.filterPillActive,
              ]}
              onPress={() => {
                setActiveFilter(key);
                if (key !== "buildings") setSelectedCategory(null);
              }}
            >
              <Ionicons
                name={filter.icon}
                size={16}
                color={
                  activeFilter === key ? "#FFFFFF" : theme.colors.text.secondary
                }
              />
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === key && styles.filterPillTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category Filters (when buildings filter is active) */}
        {(activeFilter === "buildings" || activeFilter === "all") &&
          searchQuery.trim() && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryFilterScroll}
              contentContainerStyle={styles.categoryFilterContainer}
            >
              <TouchableOpacity
                style={[
                  styles.categoryPill,
                  !selectedCategory && styles.categoryPillActive,
                ]}
                onPress={() => setSelectedCategory(null)}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    !selectedCategory && styles.categoryPillTextActive,
                  ]}
                >
                  All Categories
                </Text>
              </TouchableOpacity>
              {categoryOptions.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryPill,
                    selectedCategory === cat.id && {
                      backgroundColor: cat.color,
                    },
                  ]}
                  onPress={() =>
                    setSelectedCategory(
                      selectedCategory === cat.id ? null : cat.id,
                    )
                  }
                >
                  <Ionicons
                    name={cat.icon}
                    size={14}
                    color={selectedCategory === cat.id ? "#FFFFFF" : cat.color}
                  />
                  <Text
                    style={[
                      styles.categoryPillText,
                      selectedCategory === cat.id &&
                        styles.categoryPillTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
      </View>

      {/* Content */}
      {searchQuery.trim() ? (
        // Search Results
        <ScrollView
          style={styles.resultsContainer}
          contentContainerStyle={styles.resultsContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!hasResults ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="search"
                size={48}
                color={theme.colors.text.tertiary}
              />
              <Text style={styles.emptyTitle}>{t("search.noResults")}</Text>
              <Text style={styles.emptySubtitle}>
                Try different keywords or filters
              </Text>
            </View>
          ) : (
            <>
              {/* People Results */}
              {searchResults.people.length > 0 && (
                <View style={styles.resultSection}>
                  <View style={styles.resultSectionHeader}>
                    <Ionicons
                      name="people"
                      size={18}
                      color={theme.colors.primary.main}
                    />
                    <Text style={styles.resultSectionTitle}>
                      People & Offices
                    </Text>
                    <Text style={styles.resultCount}>
                      {searchResults.people.length}
                    </Text>
                  </View>
                  {searchResults.people.map(renderPersonResult)}
                </View>
              )}

              {/* Location Results */}
              {searchResults.locations.length > 0 && (
                <View style={styles.resultSection}>
                  <View style={styles.resultSectionHeader}>
                    <Ionicons
                      name="business"
                      size={18}
                      color={theme.colors.secondary.main}
                    />
                    <Text style={styles.resultSectionTitle}>
                      Buildings & Locations
                    </Text>
                    <Text style={styles.resultCount}>
                      {searchResults.locations.length}
                    </Text>
                  </View>
                  {searchResults.locations.map(renderLocationResult)}
                </View>
              )}
            </>
          )}
        </ScrollView>
      ) : (
        // Recent Searches
        <View style={styles.recentSection}>
          {recentSearches.length > 0 ? (
            <>
              <View style={styles.recentHeader}>
                <Text style={styles.recentTitle}>
                  {t("search.recentSearches")}
                </Text>
                <TouchableOpacity onPress={clearAllSearches}>
                  <Text style={styles.clearButton}>{t("search.clearAll")}</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={recentSearches}
                keyExtractor={(item) => item.id}
                renderItem={renderRecentItem}
                contentContainerStyle={styles.recentList}
                showsVerticalScrollIndicator={false}
              />
            </>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons
                name="time"
                size={48}
                color={theme.colors.text.tertiary}
              />
              <Text style={styles.emptyTitle}>{t("search.noRecent")}</Text>
              <Text style={styles.emptySubtitle}>{t("search.recentHint")}</Text>
            </View>
          )}
        </View>
      )}

      {/* Person Profile Modal */}
      <Modal
        visible={showProfileModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProfileModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}
          >
            {selectedPerson && (
              <>
                <View style={styles.profileHeader}>
                  <View style={styles.profileAvatar}>
                    <Text style={styles.profileAvatarText}>
                      {selectedPerson.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowProfileModal(false)}
                  >
                    <Ionicons
                      name="close"
                      size={24}
                      color={theme.colors.text.primary}
                    />
                  </TouchableOpacity>
                </View>

                <Text style={styles.profileName}>{selectedPerson.name}</Text>
                <Text style={styles.profileDepartment}>
                  {selectedPerson.department}
                </Text>

                <View style={styles.profileDetails}>
                  <TouchableOpacity
                    style={styles.detailRow}
                    onPress={() =>
                      handleNavigateToBuilding(selectedPerson.building)
                    }
                  >
                    <View
                      style={[
                        styles.detailIcon,
                        { backgroundColor: theme.colors.primary.main + "15" },
                      ]}
                    >
                      <Ionicons
                        name="business"
                        size={18}
                        color={theme.colors.primary.main}
                      />
                    </View>
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>
                        {t("search.building")}
                      </Text>
                      <Text style={styles.detailValue}>
                        {selectedPerson.building}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={theme.colors.text.tertiary}
                    />
                  </TouchableOpacity>

                  {selectedPerson.office && (
                    <View style={styles.detailRow}>
                      <View
                        style={[
                          styles.detailIcon,
                          { backgroundColor: theme.colors.accent.gold + "15" },
                        ]}
                      >
                        <Ionicons
                          name="enter-outline"
                          size={18}
                          color={theme.colors.accent.gold}
                        />
                      </View>
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>
                          {t("search.office")}
                        </Text>
                        <Text style={styles.detailValue}>
                          {selectedPerson.office}
                        </Text>
                      </View>
                    </View>
                  )}

                  {selectedPerson.phone && (
                    <View style={styles.detailRow}>
                      <View
                        style={[
                          styles.detailIcon,
                          { backgroundColor: theme.colors.accent.green + "15" },
                        ]}
                      >
                        <Ionicons
                          name="call"
                          size={18}
                          color={theme.colors.accent.green}
                        />
                      </View>
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>
                          {t("search.phone")}
                        </Text>
                        <Text style={styles.detailValue}>
                          {selectedPerson.phone}
                        </Text>
                      </View>
                    </View>
                  )}

                  {selectedPerson.email && (
                    <View style={styles.detailRow}>
                      <View
                        style={[
                          styles.detailIcon,
                          {
                            backgroundColor: theme.colors.secondary.main + "15",
                          },
                        ]}
                      >
                        <Ionicons
                          name="mail"
                          size={18}
                          color={theme.colors.secondary.main}
                        />
                      </View>
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>
                          {t("search.email")}
                        </Text>
                        <Text style={styles.detailValue} numberOfLines={1}>
                          {selectedPerson.email}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.navigateButton}
                  onPress={() =>
                    handleNavigateToBuilding(selectedPerson.building)
                  }
                >
                  <Ionicons name="navigate" size={20} color="#FFFFFF" />
                  <Text style={styles.navigateButtonText}>
                    {t("search.showOnMap")}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Location Detail Modal */}
      <Modal
        visible={showLocationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}
          >
            {selectedLocation && (
              <>
                <View style={styles.profileHeader}>
                  <View
                    style={[
                      styles.locationModalIcon,
                      {
                        backgroundColor:
                          CATEGORIES[selectedLocation.category]?.color + "20",
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        CATEGORIES[selectedLocation.category]?.icon ||
                        "location"
                      }
                      size={28}
                      color={CATEGORIES[selectedLocation.category]?.color}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowLocationModal(false)}
                  >
                    <Ionicons
                      name="close"
                      size={24}
                      color={theme.colors.text.primary}
                    />
                  </TouchableOpacity>
                </View>

                <Text style={styles.profileName}>{selectedLocation.name}</Text>
                {selectedLocation.nameAlt && (
                  <Text style={styles.profileDepartment}>
                    {selectedLocation.nameAlt}
                  </Text>
                )}

                <View
                  style={[
                    styles.categoryBadgeLarge,
                    {
                      backgroundColor:
                        CATEGORIES[selectedLocation.category]?.color + "15",
                    },
                  ]}
                >
                  <Ionicons
                    name={CATEGORIES[selectedLocation.category]?.icon}
                    size={16}
                    color={CATEGORIES[selectedLocation.category]?.color}
                  />
                  <Text
                    style={[
                      styles.categoryBadgeLargeText,
                      { color: CATEGORIES[selectedLocation.category]?.color },
                    ]}
                  >
                    {CATEGORIES[selectedLocation.category]?.label}
                  </Text>
                </View>

                {selectedLocation.description && (
                  <Text style={styles.locationDescription}>
                    {selectedLocation.description}
                  </Text>
                )}

                <TouchableOpacity
                  style={styles.navigateButton}
                  onPress={() => handleNavigateToMap(selectedLocation.id)}
                >
                  <Ionicons name="navigate" size={20} color="#FFFFFF" />
                  <Text style={styles.navigateButtonText}>
                    {t("map.viewOnMap")}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme, isTablet, isLandscape, insets) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    header: {
      backgroundColor: theme.colors.background.card,
      paddingHorizontal: isTablet ? 32 : 20,
      paddingBottom: 16,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 3,
    },
    title: {
      fontSize: isTablet ? 32 : 28,
      fontWeight: "800",
      color: theme.colors.text.primary,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: isTablet ? 16 : 14,
      color: theme.colors.text.secondary,
      marginBottom: 16,
    },
    searchInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 12,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: theme.colors.text.primary,
    },
    filterRow: {
      flexDirection: "row",
      marginTop: 14,
      gap: 10,
    },
    filterPill: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 20,
      gap: 6,
    },
    filterPillActive: {
      backgroundColor: theme.colors.primary.main,
    },
    filterPillText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text.secondary,
    },
    filterPillTextActive: {
      color: "#FFFFFF",
    },
    categoryFilterScroll: {
      marginTop: 12,
      marginHorizontal: -20,
    },
    categoryFilterContainer: {
      paddingHorizontal: 20,
      gap: 8,
    },
    categoryPill: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 16,
      gap: 6,
      marginRight: 8,
    },
    categoryPillActive: {
      backgroundColor: theme.colors.secondary.main,
    },
    categoryPillText: {
      fontSize: 12,
      fontWeight: "600",
      color: theme.colors.text.secondary,
    },
    categoryPillTextActive: {
      color: "#FFFFFF",
    },
    resultsContainer: {
      flex: 1,
    },
    resultsContent: {
      padding: isTablet ? 32 : 20,
      paddingBottom: 120,
    },
    resultSection: {
      marginBottom: 24,
    },
    resultSectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 14,
      gap: 8,
    },
    resultSectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.colors.text.primary,
      flex: 1,
    },
    resultCount: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.text.tertiary,
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
    },
    resultItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.card,
      borderRadius: 16,
      padding: 14,
      marginBottom: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    resultAvatar: {
      width: isTablet ? 52 : 46,
      height: isTablet ? 52 : 46,
      borderRadius: isTablet ? 26 : 23,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    resultAvatarText: {
      fontSize: isTablet ? 16 : 14,
      fontWeight: "700",
      color: "#FFFFFF",
    },
    resultInfo: {
      flex: 1,
    },
    resultName: {
      fontSize: isTablet ? 16 : 15,
      fontWeight: "600",
      color: theme.colors.text.primary,
      marginBottom: 2,
    },
    resultSubtext: {
      fontSize: isTablet ? 13 : 12,
      color: theme.colors.text.secondary,
      marginBottom: 4,
    },
    resultLocation: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    resultLocationText: {
      fontSize: 11,
      color: theme.colors.text.tertiary,
    },
    categoryBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    categoryBadgeText: {
      fontSize: 11,
      fontWeight: "600",
    },
    recentSection: {
      flex: 1,
      padding: isTablet ? 32 : 20,
    },
    recentHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    recentTitle: {
      fontSize: isTablet ? 20 : 18,
      fontWeight: "700",
      color: theme.colors.text.primary,
    },
    clearButton: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.accent.red,
    },
    recentList: {
      paddingBottom: 100,
    },
    recentItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
    },
    recentIcon: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    recentInfo: {
      flex: 1,
    },
    recentName: {
      fontSize: 15,
      fontWeight: "500",
      color: theme.colors.text.primary,
    },
    recentDetail: {
      fontSize: 12,
      color: theme.colors.text.tertiary,
      marginTop: 2,
    },
    removeButton: {
      padding: 4,
    },
    emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 60,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.colors.text.secondary,
      marginTop: 16,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.colors.text.tertiary,
      marginTop: 4,
      textAlign: "center",
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: theme.colors.background.card,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      padding: 24,
    },
    profileHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 16,
    },
    profileAvatar: {
      width: isTablet ? 80 : 72,
      height: isTablet ? 80 : 72,
      borderRadius: isTablet ? 40 : 36,
      backgroundColor: theme.colors.primary.main,
      alignItems: "center",
      justifyContent: "center",
    },
    profileAvatarText: {
      fontSize: isTablet ? 28 : 24,
      fontWeight: "700",
      color: "#FFFFFF",
    },
    locationModalIcon: {
      width: isTablet ? 80 : 72,
      height: isTablet ? 80 : 72,
      borderRadius: isTablet ? 40 : 36,
      alignItems: "center",
      justifyContent: "center",
    },
    closeButton: {
      padding: 4,
    },
    profileName: {
      fontSize: isTablet ? 26 : 22,
      fontWeight: "700",
      color: theme.colors.text.primary,
      marginBottom: 4,
    },
    profileDepartment: {
      fontSize: 16,
      color: theme.colors.text.secondary,
      marginBottom: 16,
    },
    categoryBadgeLarge: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      gap: 8,
      marginBottom: 16,
    },
    categoryBadgeLargeText: {
      fontSize: 14,
      fontWeight: "600",
    },
    locationDescription: {
      fontSize: 14,
      color: theme.colors.text.secondary,
      lineHeight: 22,
      marginBottom: 20,
    },
    profileDetails: {
      gap: 10,
      marginBottom: 20,
    },
    detailRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: 14,
      padding: 14,
    },
    detailIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    detailContent: {
      flex: 1,
    },
    detailLabel: {
      fontSize: 12,
      color: theme.colors.text.tertiary,
      marginBottom: 2,
    },
    detailValue: {
      fontSize: 15,
      fontWeight: "500",
      color: theme.colors.text.primary,
    },
    navigateButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.primary.main,
      borderRadius: 14,
      padding: 16,
      gap: 8,
    },
    navigateButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: "#FFFFFF",
    },
  });

export default SearchScreen;

// Map Screen - Interactive campus map with Esri satellite tiles
import React, {
  useState,
  useMemo,
  useRef,
  useCallback,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Modal,
  FlatList,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme, useLanguage, useLocation } from "../../context";
import {
  LOCATIONS,
  CATEGORIES,
  STARTING_POINTS,
  CAMPUS_CENTER,
  CAMPUS_BOUNDS,
  IFRANE_BOUNDS,
  getRoute,
  routeToLatLng,
} from "../../data";

// Helper to get coordinates for a starting point
const getStartingPointCoordinates = (point) => {
  if (!point) return CAMPUS_CENTER;
  // If it already has coordinates, use them
  if (point.coordinates) return point.coordinates;
  // Otherwise look up from LOCATIONS by id
  const loc = LOCATIONS.find((l) => l.id === point.id);
  return loc?.coordinates || CAMPUS_CENTER;
};

// Helper to extract building number from ID or name
const getBuildingDisplay = (loc) => {
  // Try to extract number from id like "building-4", "building_8b"
  const idMatch = loc.id.match(/building[-_](\d+[a-z]?)/i);
  if (idMatch) {
    return { type: "number", value: idMatch[1].toUpperCase() };
  }

  // Try to extract from name like "Building 4"
  const nameMatch = loc.name.match(/Building\s+(\d+[a-z]?)/i);
  if (nameMatch) {
    return { type: "number", value: nameMatch[1].toUpperCase() };
  }

  // Return icon based on category
  const categoryIcons = {
    academic: "📚",
    administrative: "🏛️",
    athletic: "🏃",
    religious: "🕌",
    residential: "🏠",
    dining: "🍽️",
    library: "📖",
    health: "🏥",
    parking: "🅿️",
    entrance: "🚪",
    other: "📍",
  };

  return { type: "icon", value: categoryIcons[loc.category] || "📍" };
};

const MapScreen = ({ route }) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();
  const { t, language } = useLanguage();
  const { location, locationEnabled, calculateDistance, formatDistance } =
    useLocation();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isLandscape = width > height;

  const webViewRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showStartingPointModal, setShowStartingPointModal] = useState(false);

  // Default to Building 4 as starting point
  const defaultStartingPoint = STARTING_POINTS?.find(
    (sp) => sp.id === "building-4",
  ) ||
    STARTING_POINTS?.[0] || {
      id: "building-4",
      name: "Building 4",
    };
  const [startingPoint, setStartingPoint] = useState(defaultStartingPoint);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeRoute, setActiveRoute] = useState(null);
  const [destinationId, setDestinationId] = useState(null);
  const [destination, setDestination] = useState(null);

  // Get coordinates for the current starting point
  const startingPointCoords = useMemo(() => {
    return getStartingPointCoordinates(startingPoint);
  }, [startingPoint]);

  // Handle incoming navigation params (e.g., destination from Search)
  useEffect(() => {
    if (route?.params?.locationId) {
      const loc = LOCATIONS.find((l) => l.id === route.params.locationId);
      if (loc) {
        // Set as destination and show route if available
        setDestination(loc);
        setDestinationId(loc.id);

        const routeData = getRoute(startingPoint.id, loc.id);
        if (routeData) {
          const latLngRoute = routeToLatLng(routeData);
          setActiveRoute(latLngRoute);
        }

        // Navigate to location after a short delay to allow map to load
        setTimeout(() => {
          if (webViewRef.current && loc.coordinates) {
            // Hide other markers, only show FROM and TO
            webViewRef.current.injectJavaScript(`
              showOnlyMarkers('${startingPoint.id}', '${loc.id}');
              true;
            `);

            if (routeData) {
              // Fit bounds to show the route with animated drawing
              const latLngRoute = routeToLatLng(routeData);
              const routeCoords = JSON.stringify(latLngRoute);
              webViewRef.current.injectJavaScript(`
                animateRoute(${routeCoords}, {
                  color: '#4A90D9',
                  weight: 5,
                  opacity: 0.8,
                  duration: 800
                });
                true;
              `);
            } else {
              webViewRef.current.injectJavaScript(`
                map.setView([${loc.coordinates.latitude}, ${loc.coordinates.longitude}], 17);
                true;
              `);
            }
          }
        }, 500);
      }
    }
  }, [route?.params?.locationId, startingPoint.id]);

  // Filter locations by category only (not by destination to avoid map reload)
  const filteredLocations = useMemo(() => {
    if (!selectedCategory) return LOCATIONS;
    return LOCATIONS.filter((loc) => loc.category === selectedCategory);
  }, [selectedCategory]);

  // Category filter pills
  const categories = useMemo(() => {
    return Object.entries(CATEGORIES).map(([key, value]) => ({
      id: key,
      ...value,
    }));
  }, []);

  // Handle location selection from map
  const handleLocationSelect = useCallback((locationId) => {
    const loc = LOCATIONS.find((l) => l.id === locationId);
    if (loc) {
      setSelectedLocation(loc);
      setShowLocationModal(true);
    }
  }, []);

  // Navigate to location on map
  const navigateToLocation = useCallback((loc) => {
    if (webViewRef.current && loc?.coordinates) {
      webViewRef.current.injectJavaScript(`
        map.setView([${loc.coordinates.latitude}, ${loc.coordinates.longitude}], 18);
        true;
      `);
    }
  }, []);

  // Select a destination and show route if available
  const selectDestination = useCallback(
    (loc) => {
      setDestination(loc);
      setDestinationId(loc.id);

      // Hide other markers, only show FROM and TO
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`
        showOnlyMarkers('${startingPoint.id}', '${loc.id}');
        true;
      `);
      }

      // Try to show route
      const routeData = getRoute(startingPoint.id, loc.id);
      if (routeData) {
        const latLngRoute = routeToLatLng(routeData);
        setActiveRoute(latLngRoute);

        // Draw route on map
        if (webViewRef.current) {
          const routeCoords = JSON.stringify(latLngRoute);
          webViewRef.current.injectJavaScript(`
          animateRoute(${routeCoords}, {
            color: '#4A90D9',
            weight: 5,
            opacity: 0.8,
            duration: 800
          });
          true;
        `);
        }
      } else {
        // No route available, just navigate to the destination
        navigateToLocation(loc);
      }
    },
    [startingPoint, navigateToLocation],
  );

  // Show route to a destination
  const showRouteToDestination = useCallback(
    (destId) => {
      const loc = LOCATIONS.find((l) => l.id === destId);
      if (loc) {
        selectDestination(loc);
      }
      setShowLocationModal(false);
    },
    [selectDestination],
  );

  // Clear active route and destination
  const clearRoute = useCallback(() => {
    setActiveRoute(null);
    setDestinationId(null);
    setDestination(null);
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (window.currentRoute) {
          map.removeLayer(window.currentRoute);
          window.currentRoute = null;
        }
        showAllMarkers();
        true;
      `);
    }
  }, []);

  // Generate HTML for Esri map with markers
  const mapHtml = useMemo(() => {
    const markersList = filteredLocations
      .map((loc) => {
        const cat = CATEGORIES[loc.category] || {};
        const display = getBuildingDisplay(loc);
        return `{
        id: "${loc.id}",
        lat: ${loc.coordinates.latitude},
        lng: ${loc.coordinates.longitude},
        name: "${loc.name.replace(/"/g, '\\"')}",
        category: "${loc.category}",
        color: "${cat.color || "#1E3A5F"}",
        displayType: "${display.type}",
        displayValue: "${display.value}"
      }`;
      })
      .join(",\n");

    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
    .leaflet-control-attribution { display: none !important; }
    .custom-marker {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      font-size: 12px;
      font-weight: 700;
      color: white;
    }
    .custom-marker.icon-marker {
      font-size: 16px;
    }
    .leaflet-popup-content-wrapper {
      border-radius: 12px;
      padding: 0;
    }
    .leaflet-popup-content {
      margin: 12px;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .popup-title {
      font-weight: 700;
      font-size: 14px;
      color: #1E293B;
      margin-bottom: 4px;
    }
    .popup-category {
      font-size: 12px;
      color: #64748B;
    }
    .starting-marker {
      background: linear-gradient(135deg, #4A90D9, #2563EB);
      width: 36px;
      height: 36px;
      border: 3px solid white;
      font-size: 18px;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    // Initialize map with Esri World Imagery (Satellite)
    var map = L.map('map', {
      center: [${startingPointCoords.latitude}, ${startingPointCoords.longitude}],
      zoom: 17,
      minZoom: 14,
      maxZoom: 19,
      maxBounds: [
        [${IFRANE_BOUNDS.south}, ${IFRANE_BOUNDS.west}],
        [${IFRANE_BOUNDS.north}, ${IFRANE_BOUNDS.east}]
      ],
      maxBoundsViscosity: 1.0,
      attributionControl: false
    });

    // Esri World Imagery (Satellite) layer
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    }).addTo(map);

    // Labels overlay for street names
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    }).addTo(map);

    // Campus boundary
    var campusBounds = L.rectangle([
      [${CAMPUS_BOUNDS.south}, ${CAMPUS_BOUNDS.west}],
      [${CAMPUS_BOUNDS.north}, ${CAMPUS_BOUNDS.east}]
    ], {
      color: '#1E3A5F',
      weight: 2,
      fillOpacity: 0.05,
      dashArray: '5, 5'
    }).addTo(map);

    // Markers array
    var markers = [${markersList}];
    var markerObjects = {};

    // Create custom icon with number or icon
    function createIcon(color, displayType, displayValue) {
      var content = displayType === 'number' ? displayValue : displayValue;
      var extraClass = displayType === 'icon' ? ' icon-marker' : '';
      return L.divIcon({
        className: 'custom-div-icon',
        html: '<div class="custom-marker' + extraClass + '" style="background-color: ' + color + '">' + content + '</div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      });
    }

    // Add markers
    markers.forEach(function(m) {
      var marker = L.marker([m.lat, m.lng], {
        icon: createIcon(m.color, m.displayType, m.displayValue)
      }).addTo(map);

      marker.on('click', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'locationSelect',
          id: m.id
        }));
      });

      markerObjects[m.id] = marker;
    });

    // Starting point marker - positioned at route start point
    var startingMarker = L.marker(
      [${startingPointCoords.latitude}, ${startingPointCoords.longitude}],
      {
        icon: L.divIcon({
          className: 'custom-div-icon',
          html: '<div class="custom-marker starting-marker">🧍</div>',
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        })
      }
    ).addTo(map);

    // User location marker (if available)
    ${
      locationEnabled && location && location.latitude && location.longitude
        ? `
    var userMarker = L.circleMarker([${location.latitude}, ${location.longitude}], {
      radius: 8,
      fillColor: '#4A90D9',
      color: '#FFFFFF',
      weight: 3,
      opacity: 1,
      fillOpacity: 1
    }).addTo(map);
    
    var accuracyCircle = L.circle([${location.latitude}, ${location.longitude}], {
      radius: 30,
      fillColor: '#4A90D9',
      color: '#4A90D9',
      weight: 1,
      opacity: 0.3,
      fillOpacity: 0.15
    }).addTo(map);
    `
        : ""
    }

    // Function to center on location
    function centerOn(lat, lng, zoom) {
      map.setView([lat, lng], zoom || 18);
    }

    // Function to show only specific markers (fromId and toId)
    function showOnlyMarkers(fromId, toId) {
      Object.keys(markerObjects).forEach(function(id) {
        if (id === fromId || id === toId) {
          markerObjects[id].setOpacity(1);
        } else {
          markerObjects[id].setOpacity(0);
        }
      });
    }

    // Function to show all markers
    function showAllMarkers() {
      Object.keys(markerObjects).forEach(function(id) {
        markerObjects[id].setOpacity(1);
      });
    }

    // Animate route drawing from start to end (Google Maps style)
    // Uses distance-based interpolation for smooth, continuous drawing
    function animateRoute(coords, options) {
      if (!coords || coords.length < 2) return;
      if (window.currentRoute) {
        map.removeLayer(window.currentRoute);
        window.currentRoute = null;
      }
      var opts = options || {};
      var color = opts.color || '#4A90D9';
      var weight = opts.weight || 5;
      var opacity = opts.opacity !== undefined ? opts.opacity : 0.8;
      var duration = opts.duration || 800;

      // Precompute cumulative segment lengths
      var segmentLengths = [];
      var totalLength = 0;
      for (var i = 1; i < coords.length; i++) {
        var d = Math.sqrt(
          Math.pow(coords[i][0] - coords[i-1][0], 2) +
          Math.pow(coords[i][1] - coords[i-1][1], 2)
        );
        totalLength += d;
        segmentLengths.push({ start: totalLength - d, end: totalLength, from: coords[i-1], to: coords[i] });
      }

      function getPointAtDistance(dist) {
        if (dist <= 0) return coords[0];
        if (dist >= totalLength) return coords[coords.length - 1];
        for (var j = 0; j < segmentLengths.length; j++) {
          var seg = segmentLengths[j];
          if (dist <= seg.end) {
            var t = (dist - seg.start) / (seg.end - seg.start);
            return [
              seg.from[0] + t * (seg.to[0] - seg.from[0]),
              seg.from[1] + t * (seg.to[1] - seg.from[1])
            ];
          }
        }
        return coords[coords.length - 1];
      }

      var polyline = L.polyline([], {
        color: color,
        weight: weight,
        opacity: opacity
      }).addTo(map);

      window.currentRoute = polyline;
      var startTime = null;

      function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

      function animateFrame(timestamp) {
        if (!startTime) startTime = timestamp;
        var elapsed = timestamp - startTime;
        var linearProgress = Math.min(elapsed / duration, 1);
        var progress = easeOutCubic(linearProgress);
        var distanceAlong = progress * totalLength;
        var visibleCoords = [coords[0]];
        var accumulated = 0;
        for (var k = 0; k < segmentLengths.length && accumulated + (segmentLengths[k].end - segmentLengths[k].start) <= distanceAlong; k++) {
          visibleCoords.push(segmentLengths[k].to);
          accumulated = segmentLengths[k].end;
        }
        var tip = getPointAtDistance(distanceAlong);
        if (visibleCoords[visibleCoords.length - 1][0] !== tip[0] || visibleCoords[visibleCoords.length - 1][1] !== tip[1]) {
          visibleCoords.push(tip);
        }
        polyline.setLatLngs(visibleCoords);
        if (linearProgress < 1) {
          requestAnimationFrame(animateFrame);
        } else {
          polyline.setLatLngs(coords);
          map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
        }
      }
      requestAnimationFrame(animateFrame);
    }

    // Listen for map events
    map.on('moveend', function() {
      var center = map.getCenter();
      var zoom = map.getZoom();
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'mapMove',
        lat: center.lat,
        lng: center.lng,
        zoom: zoom
      }));
    });
  </script>
</body>
</html>
    `;
  }, [
    filteredLocations,
    startingPoint,
    startingPointCoords,
    location,
    locationEnabled,
  ]);

  // Handle messages from WebView
  const handleMessage = useCallback(
    (event) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === "locationSelect") {
          handleLocationSelect(data.id);
        }
      } catch (e) {
        console.log("WebView message error:", e);
      }
    },
    [handleLocationSelect],
  );

  const styles = createStyles(theme, isTablet, isLandscape, insets);

  return (
    <View style={styles.container}>
      {/* Map */}
      <WebView
        ref={webViewRef}
        source={{ html: mapHtml }}
        style={styles.map}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
      />

      {/* Header Overlay */}
      <View style={[styles.headerOverlay, { paddingTop: insets.top }]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{t("map.title")}</Text>

          {/* Starting Point - "From" row (tap to choose Building 4, 8B, or 1) */}
          <TouchableOpacity
            style={styles.fromRow}
            onPress={() => setShowStartingPointModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.fromLabel}>{t("map.from")}</Text>
            <Text style={styles.fromValue} numberOfLines={1}>
              {language === "fr" && startingPoint.nameFr
                ? startingPoint.nameFr
                : startingPoint.name}
            </Text>
            <Ionicons
              name="chevron-down"
              size={20}
              color={theme.colors.primary.main}
            />
          </TouchableOpacity>

          {/* Search Destination Button - redirects to search tab */}
          <TouchableOpacity
            style={styles.searchDestinationButton}
            onPress={() => navigation.navigate("SearchTab")}
          >
            <Ionicons
              name="search"
              size={18}
              color={theme.colors.text.tertiary}
            />
            <Text style={styles.searchDestinationText}>
              {destination
                ? destination.name
                : t("search.searchPlaceholder") || "Search for destination..."}
            </Text>
            {destination && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  clearRoute();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={theme.colors.text.tertiary}
                />
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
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
              {t("map.allLocations")}
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryPill,
                selectedCategory === cat.id && { backgroundColor: cat.color },
              ]}
              onPress={() =>
                setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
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
                  selectedCategory === cat.id && styles.categoryPillTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Floating Action Buttons */}
      <View style={[styles.fabContainer, { bottom: insets.bottom + 100 }]}>
        {/* Zoom to campus */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            webViewRef.current?.injectJavaScript(`
              map.fitBounds([
                [${CAMPUS_BOUNDS.south}, ${CAMPUS_BOUNDS.west}],
                [${CAMPUS_BOUNDS.north}, ${CAMPUS_BOUNDS.east}]
              ]);
              true;
            `);
          }}
        >
          <Ionicons name="scan" size={22} color={theme.colors.primary.main} />
        </TouchableOpacity>

        {/* Go to Starting Point (FROM building) */}
        <TouchableOpacity
          style={[styles.fab, styles.fabPrimary]}
          onPress={() => {
            const coords = getStartingPointCoordinates(startingPoint);
            webViewRef.current?.injectJavaScript(
              `map.setView([${coords.latitude}, ${coords.longitude}], 17); true;`,
            );
          }}
        >
          <Ionicons name="locate" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Starting Point Selection Modal */}
      <Modal
        visible={showStartingPointModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStartingPointModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t("map.selectStartingPoint")}
              </Text>
              <TouchableOpacity
                onPress={() => setShowStartingPointModal(false)}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={theme.colors.text.primary}
                />
              </TouchableOpacity>
            </View>
            <FlatList
              data={STARTING_POINTS}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const itemCoords = getStartingPointCoordinates(item);
                return (
                  <TouchableOpacity
                    style={[
                      styles.startingPointOption,
                      startingPoint.id === item.id &&
                        styles.startingPointOptionActive,
                    ]}
                    onPress={() => {
                      setStartingPoint(item);
                      setShowStartingPointModal(false);
                      // Clear any active route when changing starting point
                      clearRoute();
                      // Navigate to new starting point
                      webViewRef.current?.injectJavaScript(
                        `map.setView([${itemCoords.latitude}, ${itemCoords.longitude}], 17); true;`,
                      );
                    }}
                  >
                    <Ionicons
                      name="location"
                      size={20}
                      color={
                        startingPoint.id === item.id
                          ? theme.colors.primary.main
                          : theme.colors.text.tertiary
                      }
                    />
                    <Text
                      style={[
                        styles.startingPointOptionText,
                        startingPoint.id === item.id &&
                          styles.startingPointOptionTextActive,
                      ]}
                    >
                      {language === "fr" && item.nameFr
                        ? item.nameFr
                        : item.name}
                    </Text>
                    {startingPoint.id === item.id && (
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={theme.colors.primary.main}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Location Detail Modal - Modern styling */}
      <Modal
        visible={showLocationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.locationModalContent,
              { paddingBottom: insets.bottom + 20 },
            ]}
          >
            {selectedLocation && (
              <>
                {/* Close button positioned at top right */}
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setShowLocationModal(false)}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={theme.colors.text.secondary}
                  />
                </TouchableOpacity>

                {/* Header with icon and info */}
                <View style={styles.locationModalHeaderSection}>
                  <View
                    style={[
                      styles.locationModalIconLarge,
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
                  <Text style={styles.locationModalNameText} numberOfLines={2}>
                    {selectedLocation.name}
                  </Text>
                  <View
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor:
                          CATEGORIES[selectedLocation.category]?.color + "15",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        { color: CATEGORIES[selectedLocation.category]?.color },
                      ]}
                    >
                      {CATEGORIES[selectedLocation.category]?.label}
                    </Text>
                  </View>
                </View>

                {selectedLocation.description && (
                  <Text style={styles.locationDescriptionText}>
                    {selectedLocation.description}
                  </Text>
                )}

                {locationEnabled && location && (
                  <View style={styles.distanceChip}>
                    <Ionicons
                      name="walk"
                      size={14}
                      color={theme.colors.text.secondary}
                    />
                    <Text style={styles.distanceChipText}>
                      {formatDistance(
                        calculateDistance(
                          selectedLocation.coordinates.latitude,
                          selectedLocation.coordinates.longitude,
                        ),
                      )}{" "}
                      {t("map.fromYou")}
                    </Text>
                  </View>
                )}

                <View style={styles.modalActionsRow}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      setShowLocationModal(false);
                      navigateToLocation(selectedLocation);
                    }}
                  >
                    <Ionicons
                      name="eye"
                      size={18}
                      color={theme.colors.primary.main}
                    />
                    <Text style={styles.actionButtonText}>
                      {t("map.viewOnMap")}
                    </Text>
                  </TouchableOpacity>

                  {/* Show directions button if route available from current starting point */}
                  {getRoute(startingPoint.id, selectedLocation.id) && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.actionButtonPrimary]}
                      onPress={() =>
                        showRouteToDestination(selectedLocation.id)
                      }
                    >
                      <Ionicons name="navigate" size={18} color="#FFFFFF" />
                      <Text
                        style={[
                          styles.actionButtonText,
                          styles.actionButtonTextPrimary,
                        ]}
                      >
                        {t("map.viewDirections") || "View Directions"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Active Route Indicator - positioned at bottom just above tab bar */}
      {activeRoute && (
        <View style={[styles.routeIndicator, { bottom: insets.bottom + 8 }]}>
          <View style={styles.routeIndicatorLeft}>
            <View style={styles.routeDotsColumn}>
              <View style={[styles.routeDot, styles.routeDotStart]} />
              <View style={styles.routeDotLine} />
              <View style={[styles.routeDot, styles.routeDotEnd]} />
            </View>
            <View style={styles.routeLocations}>
              <Text style={styles.routeLocationText} numberOfLines={1}>
                {language === "fr" && startingPoint.nameFr
                  ? startingPoint.nameFr
                  : startingPoint.name}
              </Text>
              <Text style={styles.routeLocationText} numberOfLines={1}>
                {LOCATIONS.find((l) => l.id === destinationId)?.name ||
                  "Destination"}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={clearRoute}
            style={styles.clearRouteButton}
          >
            <Ionicons
              name="close"
              size={18}
              color={theme.colors.text.tertiary}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const createStyles = (theme, isTablet, isLandscape, insets) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    map: {
      flex: 1,
    },
    headerOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.background.card + "F5",
      paddingHorizontal: isTablet ? 24 : 16,
      paddingBottom: 12,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    headerContent: {
      flexDirection: "column",
      marginBottom: 12,
      gap: 10,
    },
    headerTitle: {
      fontSize: isTablet ? 22 : 18,
      fontWeight: "700",
      color: theme.colors.text.primary,
      marginBottom: 8,
    },
    fromRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.primary.main + "18",
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      gap: 10,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.colors.primary.main + "40",
    },
    fromLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text.secondary,
    },
    fromValue: {
      flex: 1,
      fontSize: 16,
      fontWeight: "600",
      color: theme.colors.primary.main,
    },
    startingPointChip: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.accent.green + "15",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 16,
      gap: 5,
      maxWidth: isTablet ? 200 : 150,
    },
    startingPointChipText: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.colors.accent.green,
      flexShrink: 1,
    },
    searchDestinationButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      gap: 10,
    },
    searchDestinationText: {
      flex: 1,
      fontSize: 14,
      color: theme.colors.text.tertiary,
    },
    categoriesContainer: {
      paddingRight: 20,
      gap: 8,
    },
    categoryPill: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      gap: 6,
      marginRight: 8,
    },
    categoryPillActive: {
      backgroundColor: theme.colors.primary.main,
    },
    categoryPillText: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.text.secondary,
    },
    categoryPillTextActive: {
      color: "#FFFFFF",
    },
    fabContainer: {
      position: "absolute",
      right: 16,
      gap: 12,
    },
    fab: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.colors.background.card,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    fabPrimary: {
      backgroundColor: theme.colors.primary.main,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: theme.colors.background.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      maxHeight: "50%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.colors.text.primary,
    },
    startingPointOption: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderRadius: 12,
      marginBottom: 8,
      backgroundColor: theme.colors.background.tertiary,
      gap: 12,
    },
    startingPointOptionActive: {
      backgroundColor: theme.colors.primary.main + "15",
      borderWidth: 1,
      borderColor: theme.colors.primary.main,
    },
    startingPointOptionText: {
      flex: 1,
      fontSize: 16,
      color: theme.colors.text.primary,
    },
    startingPointOptionTextActive: {
      fontWeight: "600",
      color: theme.colors.primary.main,
    },
    locationModalContent: {
      backgroundColor: theme.colors.background.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingTop: 16,
    },
    modalCloseButton: {
      position: "absolute",
      top: 12,
      right: 12,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.background.tertiary,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1,
    },
    locationModalHeaderSection: {
      alignItems: "center",
      paddingTop: 8,
      paddingHorizontal: 20,
    },
    locationModalIconLarge: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    locationModalNameText: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.colors.text.primary,
      textAlign: "center",
      marginBottom: 8,
    },
    categoryChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    categoryChipText: {
      fontSize: 12,
      fontWeight: "600",
    },
    locationDescriptionText: {
      fontSize: 13,
      color: theme.colors.text.secondary,
      lineHeight: 19,
      marginTop: 16,
      textAlign: "center",
    },
    distanceChip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 12,
      gap: 6,
    },
    distanceChipText: {
      fontSize: 13,
      color: theme.colors.text.secondary,
    },
    modalActionsRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 20,
    },
    actionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: 12,
      paddingVertical: 14,
      gap: 8,
    },
    actionButtonPrimary: {
      backgroundColor: theme.colors.accent.green,
    },
    actionButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text.primary,
    },
    actionButtonTextPrimary: {
      color: "#FFFFFF",
    },
    routeIndicator: {
      position: "absolute",
      left: 16,
      right: 16,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.background.card,
      borderRadius: 16,
      paddingVertical: 10,
      paddingHorizontal: 14,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 6,
    },
    routeIndicatorLeft: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    routeDotsColumn: {
      alignItems: "center",
      height: 36,
      justifyContent: "space-between",
    },
    routeDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    routeDotStart: {
      backgroundColor: theme.colors.accent.green,
    },
    routeDotEnd: {
      backgroundColor: theme.colors.accent.red || theme.colors.primary.main,
    },
    routeDotLine: {
      width: 2,
      flex: 1,
      backgroundColor: theme.colors.text.tertiary + "40",
      marginVertical: 2,
    },
    routeLocations: {
      flex: 1,
      justifyContent: "space-between",
      height: 36,
    },
    routeLocationText: {
      fontSize: 13,
      fontWeight: "500",
      color: theme.colors.text.primary,
    },
    clearRouteButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.background.tertiary,
      alignItems: "center",
      justifyContent: "center",
    },
  });

export default MapScreen;

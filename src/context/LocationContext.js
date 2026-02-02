// Location Context - Manages GPS and location services
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { AppState } from "react-native";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LocationContext = createContext({
  location: null,
  locationEnabled: false,
  permissionStatus: null,
  isLoading: false,
  error: null,
  toggleLocationServices: () => {},
  refreshLocation: () => {},
  calculateDistance: () => null,
});

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [watchSubscription, setWatchSubscription] = useState(null);

  // Check the actual permission status from the OS
  const checkActualPermissionStatus = useCallback(async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(status);
      return status;
    } catch (error) {
      console.log("Error checking permission status:", error);
      return null;
    }
  }, []);

  // Verify location access by trying to get a position
  const verifyLocationAccess = useCallback(async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(status);
      
      if (status !== "granted") {
        return false;
      }
      
      // Try to actually get location to verify it works
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Low,
        timeout: 5000,
      });
      return true;
    } catch (error) {
      console.log("Location verification failed:", error);
      return false;
    }
  }, []);

  useEffect(() => {
    loadLocationPreference();
    checkActualPermissionStatus();
    
    return () => {
      // Cleanup subscription on unmount
      if (watchSubscription) {
        watchSubscription.remove();
      }
    };
  }, []);

  // Re-check permissions when app comes back to foreground
  useEffect(() => {
    const handleAppStateChange = async (nextAppState) => {
      if (nextAppState === "active") {
        const status = await checkActualPermissionStatus();
        
        // If permission was revoked while app was in background
        if (status !== "granted" && locationEnabled) {
          setLocationEnabled(false);
          await AsyncStorage.setItem("@location_enabled", "false");
          stopLocationTracking();
        }
        // If permission was granted and user had enabled location before
        else if (status === "granted" && locationEnabled && !location) {
          startLocationTracking();
        }
      }
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription?.remove();
  }, [locationEnabled, location, checkActualPermissionStatus]);

  useEffect(() => {
    if (locationEnabled) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
  }, [locationEnabled]);

  const loadLocationPreference = async () => {
    try {
      const savedPreference = await AsyncStorage.getItem("@location_enabled");
      if (savedPreference === "true") {
        setLocationEnabled(true);
      }
    } catch (error) {
      console.log("Error loading location preference:", error);
    }
  };

  const requestPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);
      return status === "granted";
    } catch (error) {
      console.log("Error requesting permission:", error);
      setError("Failed to request location permission");
      return false;
    }
  };

  const startLocationTracking = async () => {
    setIsLoading(true);
    setError(null);

    const hasPermission = await requestPermission();
    if (!hasPermission) {
      setError("Location permission denied");
      setLocationEnabled(false);
      await AsyncStorage.setItem("@location_enabled", "false");
      setIsLoading(false);
      return;
    }

    try {
      // Get initial location
      const initialLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(initialLocation.coords);

      // Start watching location
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (newLocation) => {
          setLocation(newLocation.coords);
        },
      );
      setWatchSubscription(subscription);
    } catch (error) {
      console.log("Error getting location:", error);
      setError("Failed to get location");
    }

    setIsLoading(false);
  };

  const stopLocationTracking = async () => {
    if (watchSubscription) {
      await watchSubscription.remove();
      setWatchSubscription(null);
    }
    setLocation(null);
  };

  const toggleLocationServices = async () => {
    try {
      if (locationEnabled) {
        // User wants to disable - just disable immediately
        setLocationEnabled(false);
        await AsyncStorage.setItem("@location_enabled", "false");
      } else {
        // User wants to enable - request permission first
        setIsLoading(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        // After user responds to dialog, check the ACTUAL permission status
        // This handles cases where user denies in the OS dialog
        const actualStatus = await checkActualPermissionStatus();
        console.log("Location permission - requested:", status, "actual:", actualStatus);

        if (actualStatus === "granted") {
          // Verify we can actually get location
          const canGetLocation = await verifyLocationAccess();
          
          if (canGetLocation) {
            setLocationEnabled(true);
            await AsyncStorage.setItem("@location_enabled", "true");
          } else {
            // Permission granted but can't get location (might be device setting)
            setLocationEnabled(false);
            await AsyncStorage.setItem("@location_enabled", "false");
            setError("Unable to access location. Please check device settings.");
          }
        } else {
          // Permission denied - make sure toggle stays off
          setLocationEnabled(false);
          await AsyncStorage.setItem("@location_enabled", "false");
          setPermissionStatus(actualStatus);
          console.log("Location permission denied by user");
        }
        setIsLoading(false);
      }
    } catch (error) {
      console.log("Error toggling location services:", error);
      // On error, ensure toggle stays off
      setLocationEnabled(false);
      setIsLoading(false);
    }
  };

  const refreshLocation = async () => {
    if (!locationEnabled) return;

    setIsLoading(true);
    try {
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation.coords);
    } catch (error) {
      console.log("Error refreshing location:", error);
      setError("Failed to refresh location");
    }
    setIsLoading(false);
  };

  // Calculate distance between user location and a destination (in meters)
  const calculateDistance = useCallback(
    (destLat, destLng) => {
      if (!location) return null;

      const R = 6371e3; // Earth's radius in meters
      const φ1 = (location.latitude * Math.PI) / 180;
      const φ2 = (destLat * Math.PI) / 180;
      const Δφ = ((destLat - location.latitude) * Math.PI) / 180;
      const Δλ = ((destLng - location.longitude) * Math.PI) / 180;

      const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      return R * c;
    },
    [location],
  );

  // Format distance for display
  const formatDistance = (meters) => {
    if (meters === null) return null;
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  return (
    <LocationContext.Provider
      value={{
        location,
        locationEnabled,
        permissionStatus,
        isLoading,
        error,
        toggleLocationServices,
        refreshLocation,
        calculateDistance,
        formatDistance,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
};

export default LocationContext;

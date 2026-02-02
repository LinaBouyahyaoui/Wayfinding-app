// Search History Context - Manages recent searches with AsyncStorage
import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const MAX_RECENT_SEARCHES = 10;
const STORAGE_KEY = "@recent_searches";

const SearchHistoryContext = createContext({
  recentSearches: [],
  addSearch: () => {},
  removeSearch: () => {},
  clearAllSearches: () => {},
  isLoading: false,
});

export const SearchHistoryProvider = ({ children }) => {
  const [recentSearches, setRecentSearches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSearchHistory();
  }, []);

  const loadSearchHistory = async () => {
    try {
      const savedSearches = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedSearches) {
        setRecentSearches(JSON.parse(savedSearches));
      }
    } catch (error) {
      console.log("Error loading search history:", error);
    }
    setIsLoading(false);
  };

  const saveSearchHistory = async (searches) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
    } catch (error) {
      console.log("Error saving search history:", error);
    }
  };

  const addSearch = async (searchItem) => {
    const newSearch = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...searchItem,
    };

    // Remove duplicates (same person/location)
    const filtered = recentSearches.filter((item) => {
      if (searchItem.type === "person" && item.type === "person") {
        return item.personId !== searchItem.personId;
      }
      if (searchItem.type === "location" && item.type === "location") {
        return item.locationId !== searchItem.locationId;
      }
      return true;
    });

    // Add new search at the beginning and limit to max
    const updated = [newSearch, ...filtered].slice(0, MAX_RECENT_SEARCHES);
    setRecentSearches(updated);
    await saveSearchHistory(updated);
  };

  const removeSearch = async (searchId) => {
    const updated = recentSearches.filter((item) => item.id !== searchId);
    setRecentSearches(updated);
    await saveSearchHistory(updated);
  };

  const clearAllSearches = async () => {
    setRecentSearches([]);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.log("Error clearing search history:", error);
    }
  };

  return (
    <SearchHistoryContext.Provider
      value={{
        recentSearches,
        addSearch,
        removeSearch,
        clearAllSearches,
        isLoading,
      }}
    >
      {children}
    </SearchHistoryContext.Provider>
  );
};

export const useSearchHistory = () => {
  const context = useContext(SearchHistoryContext);
  if (!context) {
    throw new Error(
      "useSearchHistory must be used within a SearchHistoryProvider",
    );
  }
  return context;
};

export default SearchHistoryContext;

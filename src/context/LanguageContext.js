// Language Context - Manages English/French translations
import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { translations } from "../i18n/translations";

const LanguageContext = createContext({
  language: "en",
  t: (key) => key,
  setLanguage: () => {},
  pendingLanguage: null,
  setPendingLanguage: () => {},
  confirmLanguageChange: () => {},
  cancelLanguageChange: () => {},
  availableLanguages: [],
});

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState("en");
  const [pendingLanguage, setPendingLanguage] = useState(null);

  const availableLanguages = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "fr", name: "French", nativeName: "Français" },
  ];

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem("@app_language");
      if (savedLanguage && translations[savedLanguage]) {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      console.log("Error loading language:", error);
    }
  };

  const setLanguage = async (lang) => {
    try {
      if (translations[lang]) {
        setLanguageState(lang);
        await AsyncStorage.setItem("@app_language", lang);
      }
    } catch (error) {
      console.log("Error saving language:", error);
    }
  };

  const confirmLanguageChange = async () => {
    if (pendingLanguage) {
      await setLanguage(pendingLanguage);
      setPendingLanguage(null);
    }
  };

  const cancelLanguageChange = () => {
    setPendingLanguage(null);
  };

  // Translation function
  const t = (key, params = {}) => {
    const keys = key.split(".");
    let value = translations[language];

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        // Fallback to English
        value = translations["en"];
        for (const fallbackKey of keys) {
          if (value && typeof value === "object" && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            return key; // Return key if not found
          }
        }
        break;
      }
    }

    // Replace parameters
    if (typeof value === "string" && Object.keys(params).length > 0) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        value = value.replace(`{${paramKey}}`, paramValue);
      });
    }

    return typeof value === "string" ? value : key;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        t,
        setLanguage,
        pendingLanguage,
        setPendingLanguage,
        confirmLanguageChange,
        cancelLanguageChange,
        availableLanguages,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

export default LanguageContext;

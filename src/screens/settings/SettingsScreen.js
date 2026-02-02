// Settings Screen - Dark mode, language, location, notifications
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  useWindowDimensions,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  useTheme,
  useLanguage,
  useLocation,
  useNotifications,
} from "../../context";

const SettingsScreen = () => {
  const insets = useSafeAreaInsets();
  const { theme, isDark, toggleTheme } = useTheme();
  const {
    language,
    t,
    pendingLanguage,
    setPendingLanguage,
    confirmLanguageChange,
    cancelLanguageChange,
    availableLanguages,
  } = useLanguage();
  const { locationEnabled, toggleLocationServices, permissionStatus } =
    useLocation();
  const { notificationsEnabled, toggleNotifications } = useNotifications();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isLandscape = width > height;

  const [showLanguageModal, setShowLanguageModal] = useState(false);

  // Handle language selection
  const handleLanguageSelect = (langCode) => {
    if (langCode !== language) {
      setPendingLanguage(langCode);
    }
  };

  // Confirm language change
  const handleConfirmLanguage = () => {
    confirmLanguageChange();
    setShowLanguageModal(false);
  };

  // Cancel language change
  const handleCancelLanguage = () => {
    cancelLanguageChange();
    setShowLanguageModal(false);
  };

  // Get current language name
  const getCurrentLanguageName = () => {
    const lang = availableLanguages.find((l) => l.code === language);
    return lang ? lang.nativeName : "English";
  };

  const styles = createStyles(theme, isTablet, isLandscape, insets);

  const SettingItem = ({
    icon,
    iconColor,
    title,
    subtitle,
    value,
    onPress,
    hasSwitch,
    hasChevron,
    switchValue,
    onSwitchChange,
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      activeOpacity={hasSwitch ? 1 : 0.7}
      disabled={hasSwitch}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconColor + "15" }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {hasSwitch && (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{
            false: theme.colors.background.tertiary,
            true: theme.colors.primary.main + "50",
          }}
          thumbColor={
            switchValue ? theme.colors.primary.main : theme.colors.text.tertiary
          }
        />
      )}
      {value && !hasSwitch && <Text style={styles.settingValue}>{value}</Text>}
      {hasChevron && (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={theme.colors.text.tertiary}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t("settings.title")}</Text>
          <Text style={styles.subtitle}>{t("settings.subtitle")}</Text>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("settings.appearance")}</Text>
          <View style={styles.sectionContent}>
            <SettingItem
              icon={isDark ? "moon" : "sunny"}
              iconColor={isDark ? "#9B7DFF" : "#F5A623"}
              title={t("settings.darkMode")}
              subtitle={
                isDark ? t("settings.darkModeOn") : t("settings.darkModeOff")
              }
              hasSwitch
              switchValue={isDark}
              onSwitchChange={toggleTheme}
            />
          </View>
        </View>

        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("settings.language")}</Text>
          <View style={styles.sectionContent}>
            <SettingItem
              icon="language"
              iconColor={theme.colors.primary.main}
              title={t("settings.appLanguage")}
              value={getCurrentLanguageName()}
              hasChevron
              onPress={() => setShowLanguageModal(true)}
            />
          </View>
        </View>

        {/* Privacy & Permissions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("settings.privacy")}</Text>
          <View style={styles.sectionContent}>
            <SettingItem
              icon="location"
              iconColor={theme.colors.accent.green}
              title={t("settings.locationServices")}
              subtitle={
                permissionStatus === "denied"
                  ? t("settings.locationDenied")
                  : locationEnabled
                    ? t("settings.locationOn")
                    : t("settings.locationOff")
              }
              hasSwitch
              switchValue={locationEnabled}
              onSwitchChange={toggleLocationServices}
            />
            <SettingItem
              icon="notifications"
              iconColor={theme.colors.accent.orange}
              title={t("settings.notifications")}
              subtitle={
                notificationsEnabled
                  ? t("settings.notificationsOn")
                  : t("settings.notificationsOff")
              }
              hasSwitch
              switchValue={notificationsEnabled}
              onSwitchChange={toggleNotifications}
            />
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("settings.about")}</Text>
          <View style={styles.sectionContent}>
            <SettingItem
              icon="information-circle"
              iconColor={theme.colors.secondary.main}
              title={t("settings.version")}
              value="1.0.0"
            />
            <SettingItem
              icon="school"
              iconColor={theme.colors.primary.main}
              title={t("settings.university")}
              value="AUI"
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>AUI WayFinder</Text>
          <Text style={styles.footerSubtext}>
            © 2025 Al Akhawayn University
          </Text>
        </View>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={handleCancelLanguage}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t("settings.selectLanguage")}
              </Text>
              <TouchableOpacity onPress={handleCancelLanguage}>
                <Ionicons
                  name="close"
                  size={24}
                  color={theme.colors.text.primary}
                />
              </TouchableOpacity>
            </View>

            {/* Language Options */}
            {availableLanguages.map((lang) => {
              const isSelected = (pendingLanguage || language) === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageOption,
                    isSelected && styles.languageOptionSelected,
                  ]}
                  onPress={() => handleLanguageSelect(lang.code)}
                >
                  <View style={styles.languageInfo}>
                    <Text
                      style={[
                        styles.languageName,
                        isSelected && styles.languageNameSelected,
                      ]}
                    >
                      {lang.nativeName}
                    </Text>
                    <Text style={styles.languageCode}>{lang.name}</Text>
                  </View>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={theme.colors.primary.main}
                    />
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Confirm Button */}
            {pendingLanguage && pendingLanguage !== language && (
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmLanguage}
              >
                <Text style={styles.confirmButtonText}>
                  {t("settings.confirmLanguage")}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const createStyles = (theme, isTablet, isLandscape, insets) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: isTablet ? 40 : 20,
      paddingBottom: 120,
    },
    header: {
      marginBottom: 32,
    },
    title: {
      fontSize: isTablet ? 36 : 32,
      fontWeight: "800",
      color: theme.colors.text.primary,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: isTablet ? 16 : 14,
      color: theme.colors.text.secondary,
    },
    section: {
      marginBottom: 28,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text.tertiary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 12,
      marginLeft: 4,
    },
    sectionContent: {
      backgroundColor: theme.colors.background.card,
      borderRadius: 16,
      overflow: "hidden",
    },
    settingItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.divider,
    },
    settingIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    settingContent: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.colors.text.primary,
    },
    settingSubtitle: {
      fontSize: 13,
      color: theme.colors.text.tertiary,
      marginTop: 2,
    },
    settingValue: {
      fontSize: 15,
      color: theme.colors.text.secondary,
      marginRight: 8,
    },
    footer: {
      alignItems: "center",
      paddingTop: 24,
    },
    footerText: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.colors.text.secondary,
    },
    footerSubtext: {
      fontSize: 13,
      color: theme.colors.text.tertiary,
      marginTop: 4,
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
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 24,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: "700",
      color: theme.colors.text.primary,
    },
    languageOption: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 18,
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: 14,
      marginBottom: 12,
    },
    languageOptionSelected: {
      backgroundColor: theme.colors.primary.main + "15",
      borderWidth: 2,
      borderColor: theme.colors.primary.main,
    },
    languageInfo: {
      flex: 1,
    },
    languageName: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.colors.text.primary,
    },
    languageNameSelected: {
      color: theme.colors.primary.main,
    },
    languageCode: {
      fontSize: 14,
      color: theme.colors.text.tertiary,
      marginTop: 2,
    },
    confirmButton: {
      backgroundColor: theme.colors.primary.main,
      borderRadius: 14,
      padding: 18,
      alignItems: "center",
      marginTop: 12,
    },
    confirmButtonText: {
      fontSize: 17,
      fontWeight: "600",
      color: "#FFFFFF",
    },
  });

export default SettingsScreen;

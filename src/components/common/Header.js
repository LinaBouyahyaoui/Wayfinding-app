// Header Component for screens
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Spacing } from "../../constants/spacing";
import { TextStyles } from "../../constants/typography";

const Header = ({
  title,
  subtitle,
  showBackButton = false,
  onBackPress,
  rightComponent,
  transparent = false,
  dark = false,
  style,
}) => {
  const insets = useSafeAreaInsets();

  const textColor = dark ? Colors.text.inverse : Colors.text.primary;
  const iconColor = dark ? Colors.neutral.white : Colors.primary.main;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.sm },
        transparent && styles.transparent,
        dark && styles.dark,
        style,
      ]}
    >
      <View style={styles.content}>
        {/* Left section */}
        <View style={styles.leftSection}>
          {showBackButton && (
            <TouchableOpacity
              onPress={onBackPress}
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-back" size={28} color={iconColor} />
            </TouchableOpacity>
          )}
        </View>

        {/* Center section */}
        <View style={styles.centerSection}>
          <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text
              style={[
                styles.subtitle,
                {
                  color: dark
                    ? Colors.neutral.lightGray
                    : Colors.text.secondary,
                },
              ]}
            >
              {subtitle}
            </Text>
          )}
        </View>

        {/* Right section */}
        <View style={styles.rightSection}>{rightComponent}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.neutral.white,
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.lightGray,
  },
  transparent: {
    backgroundColor: "transparent",
    borderBottomWidth: 0,
  },
  dark: {
    backgroundColor: Colors.primary.main,
    borderBottomWidth: 0,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  leftSection: {
    width: 44,
    alignItems: "flex-start",
  },
  centerSection: {
    flex: 1,
    alignItems: "center",
  },
  rightSection: {
    width: 44,
    alignItems: "flex-end",
  },
  backButton: {
    padding: Spacing.xs,
  },
  title: {
    ...TextStyles.h4,
    textAlign: "center",
  },
  subtitle: {
    ...TextStyles.caption,
    marginTop: 2,
  },
});

export default Header;

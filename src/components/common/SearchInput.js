// Search Input Component
import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Spacing, BorderRadius, Shadows } from "../../constants/spacing";
import { Typography } from "../../constants/typography";

const SearchInput = ({
  value,
  onChangeText,
  placeholder = "Search buildings, rooms...",
  onFocus,
  onBlur,
  onClear,
  autoFocus = false,
  style,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleClear = () => {
    onChangeText("");
    onClear?.();
  };

  return (
    <View
      style={[styles.container, isFocused && styles.containerFocused, style]}
    >
      <Ionicons
        name="search"
        size={20}
        color={isFocused ? Colors.primary.main : Colors.neutral.mediumGray}
        style={styles.searchIcon}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.neutral.mediumGray}
        style={styles.input}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
          <Ionicons
            name="close-circle"
            size={20}
            color={Colors.neutral.mediumGray}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.neutral.offWhite,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.base,
    height: 50,
    borderWidth: 2,
    borderColor: "transparent",
  },
  containerFocused: {
    backgroundColor: Colors.neutral.white,
    borderColor: Colors.primary.main,
    ...Shadows.md,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    paddingVertical: Spacing.sm,
  },
  clearButton: {
    padding: Spacing.xs,
  },
});

export default SearchInput;

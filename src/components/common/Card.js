// Reusable Card Component
import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Colors } from "../../constants/colors";
import { Spacing, BorderRadius, Shadows } from "../../constants/spacing";

const Card = ({
  children,
  onPress,
  variant = "elevated", // elevated, outlined, filled
  padding = "medium", // none, small, medium, large
  style,
}) => {
  const getCardStyles = () => {
    const baseStyles = [
      styles.base,
      styles[variant],
      styles[`padding_${padding}`],
    ];
    return baseStyles;
  };

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        style={[...getCardStyles(), style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[...getCardStyles(), style]}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.neutral.white,
  },
  // Variants
  elevated: {
    ...Shadows.lg,
  },
  outlined: {
    borderWidth: 1,
    borderColor: Colors.neutral.lightGray,
  },
  filled: {
    backgroundColor: Colors.neutral.offWhite,
  },
  // Padding options
  padding_none: {
    padding: 0,
  },
  padding_small: {
    padding: Spacing.sm,
  },
  padding_medium: {
    padding: Spacing.base,
  },
  padding_large: {
    padding: Spacing.xl,
  },
});

export default Card;

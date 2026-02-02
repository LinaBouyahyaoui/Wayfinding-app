// Reusable Button Component
import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../../constants/colors";
import { Spacing, BorderRadius, Shadows } from "../../constants/spacing";
import { TextStyles } from "../../constants/typography";

const Button = ({
  title,
  onPress,
  variant = "primary", // primary, secondary, outline, ghost
  size = "medium", // small, medium, large
  disabled = false,
  loading = false,
  icon = null,
  iconPosition = "left",
  fullWidth = false,
  style,
  textStyle,
}) => {
  const getButtonStyles = () => {
    const baseStyles = [styles.base, styles[size]];

    if (fullWidth) {
      baseStyles.push(styles.fullWidth);
    }

    if (disabled) {
      baseStyles.push(styles.disabled);
    }

    if (variant === "outline") {
      baseStyles.push(styles.outline);
    } else if (variant === "ghost") {
      baseStyles.push(styles.ghost);
    }

    return baseStyles;
  };

  const getTextColor = () => {
    if (disabled) return Colors.neutral.mediumGray;
    if (variant === "outline" || variant === "ghost")
      return Colors.primary.main;
    return Colors.primary.contrast;
  };

  const renderContent = () => (
    <View style={styles.contentContainer}>
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {icon && iconPosition === "left" && (
            <View style={styles.iconLeft}>{icon}</View>
          )}
          <Text
            style={[
              styles.text,
              styles[`text_${size}`],
              { color: getTextColor() },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === "right" && (
            <View style={styles.iconRight}>{icon}</View>
          )}
        </>
      )}
    </View>
  );

  if (variant === "primary" && !disabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[...getButtonStyles(), style]}
      >
        <LinearGradient
          colors={Colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, styles[size]]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === "secondary" && !disabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[...getButtonStyles(), styles.secondary, style]}
      >
        {renderContent()}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[...getButtonStyles(), style]}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.md,
  },
  gradient: {
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  // Sizes
  small: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    minHeight: 36,
  },
  medium: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },
  large: {
    paddingHorizontal: Spacing["2xl"],
    paddingVertical: Spacing.base,
    minHeight: 56,
  },
  // Variants
  secondary: {
    backgroundColor: Colors.secondary.main,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: Colors.primary.main,
    ...Shadows.none,
  },
  ghost: {
    backgroundColor: "transparent",
    ...Shadows.none,
  },
  disabled: {
    backgroundColor: Colors.neutral.lightGray,
    ...Shadows.none,
  },
  fullWidth: {
    width: "100%",
  },
  // Text styles
  text: {
    ...TextStyles.button,
  },
  text_small: {
    fontSize: 14,
  },
  text_medium: {
    fontSize: 16,
  },
  text_large: {
    fontSize: 18,
  },
  // Icon spacing
  iconLeft: {
    marginRight: Spacing.sm,
  },
  iconRight: {
    marginLeft: Spacing.sm,
  },
});

export default Button;

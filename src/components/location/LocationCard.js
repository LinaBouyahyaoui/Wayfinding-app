// Building/Location Card for displaying campus locations
import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../common";
import { Colors } from "../../constants/colors";
import { Spacing, BorderRadius } from "../../constants/spacing";
import { TextStyles } from "../../constants/typography";

const LocationCard = ({
  name,
  category,
  distance,
  image,
  icon = "location",
  onPress,
  style,
}) => {
  const getCategoryColor = () => {
    switch (category?.toLowerCase()) {
      case "academic":
        return Colors.secondary.main;
      case "administrative":
        return Colors.accent.gold;
      case "residential":
        return Colors.accent.green;
      case "dining":
        return Colors.accent.orange;
      case "sports":
        return Colors.accent.red;
      default:
        return Colors.primary.main;
    }
  };

  const getCategoryIcon = () => {
    switch (category?.toLowerCase()) {
      case "academic":
        return "school";
      case "administrative":
        return "business";
      case "residential":
        return "home";
      case "dining":
        return "restaurant";
      case "sports":
        return "fitness";
      case "library":
        return "library";
      default:
        return "location";
    }
  };

  return (
    <Card
      onPress={onPress}
      variant="elevated"
      padding="none"
      style={[styles.card, style]}
    >
      <View style={styles.container}>
        {/* Icon/Image */}
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: getCategoryColor() + "15" },
          ]}
        >
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <Ionicons
              name={getCategoryIcon()}
              size={28}
              color={getCategoryColor()}
            />
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {category && (
            <View style={styles.categoryRow}>
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: getCategoryColor() + "20" },
                ]}
              >
                <Text
                  style={[styles.categoryText, { color: getCategoryColor() }]}
                >
                  {category}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Distance & Arrow */}
        <View style={styles.rightSection}>
          {distance && <Text style={styles.distance}>{distance}</Text>}
          <Ionicons
            name="chevron-forward"
            size={20}
            color={Colors.neutral.mediumGray}
          />
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: Spacing.sm,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.base,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  name: {
    ...TextStyles.h5,
    color: Colors.text.primary,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  categoryText: {
    ...TextStyles.caption,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  rightSection: {
    alignItems: "flex-end",
  },
  distance: {
    ...TextStyles.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
});

export default LocationCard;

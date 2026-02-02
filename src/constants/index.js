// Export all constants from a single entry point
export { Colors, default as colors } from "./colors";
export { Typography, TextStyles, default as typography } from "./typography";
export { Spacing, BorderRadius, Shadows, default as spacing } from "./spacing";

// Theme object combining all constants
import { Colors } from "./colors";
import { Typography, TextStyles } from "./typography";
import { Spacing, BorderRadius, Shadows } from "./spacing";

export const Theme = {
  colors: Colors,
  typography: Typography,
  textStyles: TextStyles,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
};

export default Theme;

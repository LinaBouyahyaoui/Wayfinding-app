// Compass Component - The main navigation compass for wayfinding
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { Magnetometer } from "expo-sensors";
import Svg, {
  Circle,
  Line,
  Path,
  Text as SvgText,
  G,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from "react-native-svg";
import { Colors } from "../../constants/colors";
import { Spacing } from "../../constants/spacing";
import { TextStyles } from "../../constants/typography";

const { width } = Dimensions.get("window");
const COMPASS_SIZE = width * 0.75;
const CENTER = COMPASS_SIZE / 2;
const RADIUS = COMPASS_SIZE / 2 - 20;

const Compass = ({
  targetDirection = null, // Direction to destination in degrees
  targetName = null,
  showTarget = false,
  size = COMPASS_SIZE,
}) => {
  const [heading, setHeading] = useState(0);
  const [subscription, setSubscription] = useState(null);
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const center = size / 2;
  const radius = size / 2 - 20;

  useEffect(() => {
    subscribe();
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: heading,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [heading]);

  const subscribe = async () => {
    const isAvailable = await Magnetometer.isAvailableAsync();
    if (isAvailable) {
      Magnetometer.setUpdateInterval(100);
      setSubscription(
        Magnetometer.addListener((data) => {
          const { x, y } = data;
          let angle = Math.atan2(y, x) * (180 / Math.PI);
          angle = angle >= 0 ? angle : angle + 360;
          setHeading(Math.round(angle));
        }),
      );
    }
  };

  const unsubscribe = () => {
    subscription && subscription.remove();
    setSubscription(null);
  };

  const getCardinalDirection = (degrees) => {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  // Calculate angle to rotate from current heading to target
  const getTargetAngle = () => {
    if (targetDirection === null) return 0;
    return targetDirection - heading;
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ["0deg", "-360deg"],
  });

  return (
    <View style={styles.container}>
      {/* Heading display */}
      <View style={styles.headingContainer}>
        <Text style={styles.headingText}>{heading}°</Text>
        <Text style={styles.cardinalText}>{getCardinalDirection(heading)}</Text>
      </View>

      {/* Compass */}
      <View style={[styles.compassContainer, { width: size, height: size }]}>
        <Animated.View style={{ transform: [{ rotate: rotation }] }}>
          <Svg width={size} height={size}>
            <Defs>
              <SvgLinearGradient
                id="compassGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={Colors.primary.main} />
                <Stop offset="100%" stopColor={Colors.primary.light} />
              </SvgLinearGradient>
              <SvgLinearGradient
                id="ringGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={Colors.neutral.lightGray} />
                <Stop offset="100%" stopColor={Colors.neutral.white} />
              </SvgLinearGradient>
            </Defs>

            {/* Outer ring */}
            <Circle
              cx={center}
              cy={center}
              r={radius}
              fill="url(#ringGrad)"
              stroke={Colors.neutral.lightGray}
              strokeWidth={2}
            />

            {/* Inner circle */}
            <Circle
              cx={center}
              cy={center}
              r={radius * 0.85}
              fill={Colors.neutral.white}
              stroke={Colors.neutral.lightGray}
              strokeWidth={1}
            />

            {/* Degree markers */}
            {[...Array(72)].map((_, i) => {
              const angle = (i * 5 - 90) * (Math.PI / 180);
              const isMajor = i % 6 === 0;
              const isCardinal = i % 18 === 0;
              const innerR =
                radius * (isCardinal ? 0.7 : isMajor ? 0.75 : 0.82);
              const outerR = radius * 0.88;

              return (
                <Line
                  key={i}
                  x1={center + innerR * Math.cos(angle)}
                  y1={center + innerR * Math.sin(angle)}
                  x2={center + outerR * Math.cos(angle)}
                  y2={center + outerR * Math.sin(angle)}
                  stroke={
                    isCardinal ? Colors.primary.main : Colors.neutral.mediumGray
                  }
                  strokeWidth={isCardinal ? 3 : isMajor ? 2 : 1}
                />
              );
            })}

            {/* Cardinal directions */}
            {[
              { label: "N", angle: -90, color: Colors.accent.red },
              { label: "E", angle: 0, color: Colors.text.secondary },
              { label: "S", angle: 90, color: Colors.text.secondary },
              { label: "W", angle: 180, color: Colors.text.secondary },
            ].map(({ label, angle, color }) => {
              const radians = angle * (Math.PI / 180);
              const labelR = radius * 0.58;
              return (
                <SvgText
                  key={label}
                  x={center + labelR * Math.cos(radians)}
                  y={center + labelR * Math.sin(radians) + 6}
                  fill={color}
                  fontSize={18}
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {label}
                </SvgText>
              );
            })}

            {/* North pointer */}
            <G>
              {/* North (red) */}
              <Path
                d={`M ${center} ${center - radius * 0.4} 
                    L ${center - 12} ${center} 
                    L ${center} ${center - 10}
                    L ${center + 12} ${center} Z`}
                fill={Colors.accent.red}
              />
              {/* South (gray) */}
              <Path
                d={`M ${center} ${center + radius * 0.4} 
                    L ${center - 12} ${center} 
                    L ${center} ${center + 10}
                    L ${center + 12} ${center} Z`}
                fill={Colors.neutral.darkGray}
              />
            </G>

            {/* Center dot */}
            <Circle cx={center} cy={center} r={8} fill={Colors.primary.main} />
            <Circle cx={center} cy={center} r={4} fill={Colors.neutral.white} />
          </Svg>
        </Animated.View>

        {/* Target direction indicator (fixed, outside compass rotation) */}
        {showTarget && targetDirection !== null && (
          <View
            style={[
              styles.targetIndicator,
              {
                transform: [
                  { translateX: -15 },
                  { translateY: -radius - 30 },
                  { rotate: `${getTargetAngle()}deg` },
                ],
              },
            ]}
          >
            <View style={styles.targetArrow} />
          </View>
        )}
      </View>

      {/* Target info */}
      {showTarget && targetName && (
        <View style={styles.targetInfo}>
          <Text style={styles.targetLabel}>Navigate to</Text>
          <Text style={styles.targetName}>{targetName}</Text>
          {targetDirection !== null && (
            <Text style={styles.targetDirection}>
              {Math.round(getTargetAngle())}°{" "}
              {getCardinalDirection(targetDirection)}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  headingContainer: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  headingText: {
    ...TextStyles.h1,
    color: Colors.primary.main,
  },
  cardinalText: {
    ...TextStyles.h4,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  compassContainer: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  targetIndicator: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  targetArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderBottomWidth: 25,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: Colors.accent.gold,
  },
  targetInfo: {
    alignItems: "center",
    marginTop: Spacing.xl,
    backgroundColor: Colors.neutral.offWhite,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.base,
    borderRadius: 16,
  },
  targetLabel: {
    ...TextStyles.caption,
    color: Colors.text.tertiary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  targetName: {
    ...TextStyles.h4,
    color: Colors.text.primary,
    marginTop: Spacing.xs,
  },
  targetDirection: {
    ...TextStyles.body,
    color: Colors.secondary.main,
    marginTop: Spacing.xs,
  },
});

export default Compass;

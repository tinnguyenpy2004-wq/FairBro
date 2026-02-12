import React, { useEffect, useRef } from "react";
import { Animated, Text, View, Dimensions, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { LinearGradient } from "expo-linear-gradient";

const SCREEN_WIDTH = Dimensions.get("window").width;

/* ======================= ANIMATED ICON COMPONENT ======================= */
const AnimatedIcon = ({ type }: { type: string }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.2,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(rotateAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const icons = {
    success: "✓",
    error: "✕",
    info: "ℹ",
  };

  return (
    <Animated.View
      style={[
        styles.iconWrapper,
        {
          transform: [{ scale: scaleAnim }, { rotate }],
        },
      ]}
    >
      <Text style={styles.iconText}>{icons[type as keyof typeof icons]}</Text>
    </Animated.View>
  );
};

/* ======================= PARTICLE EFFECT ======================= */
const Particle = ({ delay, type }: { delay: number; type: string }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(
    new Animated.Value((Math.random() - 0.5) * 20),
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -30,
        duration: 1000,
        delay,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 600,
          delay: delay + 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const config = {
    success: "#22C55E",
    error: "#EF4444",
    info: "#3B82F6",
  };

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          backgroundColor: config[type as keyof typeof config],
          transform: [{ translateY }, { translateX }],
          opacity,
        },
      ]}
    />
  );
};

/* ======================= CUSTOM TOAST COMPONENT ======================= */
const HorizontalToast = ({ text1, text2, type }: any) => {
  const translateX = useRef(new Animated.Value(-SCREEN_WIDTH)).current; // Đổi từ SCREEN_WIDTH sang -SCREEN_WIDTH
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: 0,
        tension: 70,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 100,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start();
  }, []);

  const config = {
    error: {
      gradient: ["#FEE2E2", "#FECACA"] as const,
      accent: "#DC2626",
      accentGradient: ["#EF4444", "#DC2626"] as const,
      shadow: "#EF4444",
      emoji: "😢",
    },
    success: {
      gradient: ["#D1FAE5", "#A7F3D0"] as const,
      accent: "#059669",
      accentGradient: ["#10B981", "#059669"] as const,
      shadow: "#10B981",
      emoji: "🎉",
    },
    info: {
      gradient: ["#DBEAFE", "#BFDBFE"] as const,
      accent: "#2563EB",
      accentGradient: ["#3B82F6", "#2563EB"] as const,
      shadow: "#3B82F6",
      emoji: "💡",
    },
  };

  const style = config[type as keyof typeof config] || config.info;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["100%", "0%"],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          shadowColor: style.shadow,
          transform: [{ translateX }, { scale }],
          opacity,
        },
      ]}
    >
      {/* Particles for success */}
      {type === "success" && (
        <View style={styles.particlesContainer}>
          {[0, 100, 200, 300].map((delay, index) => (
            <Particle key={index} delay={delay} type={type} />
          ))}
        </View>
      )}

      <LinearGradient
        colors={style.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Icon with gradient */}
        <LinearGradient
          colors={style.accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconContainer}
        >
          <AnimatedIcon type={type} />
        </LinearGradient>

        {/* Content */}
        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: style.accent }]}>{text1}</Text>
            <Text style={styles.emoji}>{style.emoji}</Text>
          </View>
          {text2 && (
            <Text style={styles.subtitle} numberOfLines={2}>
              {text2}
            </Text>
          )}
        </View>

        {/* Animated Progress Bar */}
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressWidth,
              backgroundColor: style.accent,
            },
          ]}
        />

        {/* Shine Effect */}
        <View style={styles.shineContainer}>
          <LinearGradient
            colors={["transparent", "rgba(255,255,255,0.3)", "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.shine}
          />
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

/* ======================= STYLES ======================= */
const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH - 48, // Giảm từ 32 xuống 48 để nhỏ hơn
    marginHorizontal: 24, // Tăng margin
    marginTop: 12, // Giảm marginTop để sát trên hơn
    borderRadius: 16, // Giảm border radius
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
    overflow: "hidden",
  },
  gradientContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12, // Giảm từ 18
    paddingHorizontal: 12, // Giảm từ 16
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.5)",
  },
  particlesContainer: {
    position: "absolute",
    left: 40,
    top: 15,
    width: 40,
    height: 40,
  },
  particle: {
    position: "absolute",
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  iconContainer: {
    width: 40, // Giảm từ 48
    height: 40, // Giảm từ 48
    borderRadius: 20, // Giảm từ 24
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10, // Giảm từ 14
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  iconWrapper: {
    width: 24, // Giảm từ 28
    height: 24, // Giảm từ 28
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 20, // Giảm từ 24
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  textContainer: {
    flex: 1,
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  title: {
    fontSize: 14, // Giảm từ 17
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  emoji: {
    fontSize: 14, // Giảm từ 16
  },
  subtitle: {
    fontSize: 12, // Giảm từ 14
    color: "#374151",
    fontWeight: "500",
    lineHeight: 16,
    marginTop: 2,
  },
  progressBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: 3, // Giảm từ 4
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  shineContainer: {
    position: "absolute",
    top: 0,
    left: -100,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  shine: {
    width: 100,
    height: "100%",
    transform: [{ skewX: "-20deg" }],
  },
});

/* ======================= TOAST CONFIG ======================= */
export const toastConfig = {
  success: (props: any) => <HorizontalToast {...props} type="success" />,
  error: (props: any) => <HorizontalToast {...props} type="error" />,
  info: (props: any) => <HorizontalToast {...props} type="info" />,
};

/* ======================= HELPER FUNCTIONS ======================= */
export const showSuccess = (title: string, desc?: string) =>
  Toast.show({
    type: "success",
    text1: title,
    text2: desc,
    position: "top",
    visibilityTime: 3000,
    autoHide: true,
  });

export const showError = (title: string, desc?: string) =>
  Toast.show({
    type: "error",
    text1: title,
    text2: desc,
    position: "top",
    visibilityTime: 4000,
    autoHide: true,
  });

export const showInfo = (title: string, desc?: string) =>
  Toast.show({
    type: "info",
    text1: title,
    text2: desc,
    position: "top",
    visibilityTime: 3000,
    autoHide: true,
  });

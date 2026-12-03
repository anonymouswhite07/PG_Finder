import React, { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAuthStore } from "@/store/authStore";

export default function AnimatedSplashScreen() {
  const router = useRouter();
  const { isHydrated, accessToken, role } = useAuthStore();

  const logoScale = useSharedValue(0.4);
  const logoOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.45);
  const titleTranslateY = useSharedValue(24);
  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const barWidth = useSharedValue(0);

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 11, stiffness: 120 });
    logoOpacity.value = withTiming(1, { duration: 450 });

    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.55, { duration: 1100, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 0 })
      ),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1100, easing: Easing.out(Easing.ease) }),
        withTiming(0.45, { duration: 0 })
      ),
      -1,
      false
    );

    titleTranslateY.value = withDelay(250, withSpring(0, { damping: 14 }));
    titleOpacity.value = withDelay(250, withTiming(1, { duration: 450 }));
    subtitleOpacity.value = withDelay(500, withTiming(1, { duration: 450 }));
    barWidth.value = withDelay(300, withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }));
  }, [barWidth, logoOpacity, logoScale, pulseOpacity, pulseScale, subtitleOpacity, titleOpacity, titleTranslateY]);

  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      if (accessToken && role === "user") {
        router.replace("/(user)/home");
      } else if (accessToken && role === "owner") {
        router.replace("/(owner)/dashboard");
      } else {
        router.replace("/(auth)/onboarding");
      }
    }, 1850);
    return () => clearTimeout(timer);
  }, [isHydrated, accessToken, role, router]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: titleTranslateY.value }],
    opacity: titleOpacity.value,
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.round(barWidth.value * 100)}%`,
  }));

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#EA580C",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 32,
      }}
    >
      {/* Decorative soft white circles */}
      <View
        style={{
          position: "absolute",
          top: -80,
          right: -60,
          width: 240,
          height: 240,
          borderRadius: 120,
          backgroundColor: "rgba(255,255,255,0.08)",
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: -100,
          left: -70,
          width: 280,
          height: 280,
          borderRadius: 140,
          backgroundColor: "rgba(255,255,255,0.07)",
        }}
      />

      <View style={{ alignItems: "center", justifyContent: "center", marginBottom: 28 }}>
        <Animated.View
          style={[
            {
              position: "absolute",
              width: 112,
              height: 112,
              borderRadius: 56,
              backgroundColor: "#FFFFFF",
            },
            pulseStyle,
          ]}
        />
        <Animated.View
          style={[
            {
              width: 108,
              height: 108,
              borderRadius: 34,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.22,
              shadowRadius: 18,
              elevation: 10,
            },
            logoStyle,
          ]}
        >
          <LordiconIcon name="building" size={64} color="#EA580C" />
        </Animated.View>
      </View>

      <Animated.View style={titleStyle}>
        <Text
          style={{
            fontSize: 36,
            fontWeight: "900",
            color: "#FFFFFF",
            letterSpacing: -0.5,
            textAlign: "center",
          }}
        >
          PG Finder
        </Text>
      </Animated.View>

      <Animated.View style={subtitleStyle}>
        <Text
          style={{
            fontSize: 15,
            color: "#FFEDD5",
            fontWeight: "600",
            marginTop: 8,
            textAlign: "center",
          }}
        >
          Smart Stays · Transparent Trust Score
        </Text>
      </Animated.View>

      {/* Animated Loading Bar */}
      <View
        style={{
          width: 180,
          height: 5,
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.28)",
          overflow: "hidden",
          marginTop: 42,
        }}
      >
        <Animated.View
          style={[
            {
              height: "100%",
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
            },
            progressStyle,
          ]}
        />
      </View>
    </View>
  );
}

import React, { useEffect, useRef } from "react";
import LottieView from "lottie-react-native";

export type LordiconName =
  | "home"
  | "compass"
  | "heart"
  | "user"
  | "location"
  | "search"
  | "sparkles"
  | "shield"
  | "building"
  | "sliders";

const ICONS: Record<LordiconName, any> = {
  home: require("../../../assets/lordicon/home.json"),
  compass: require("../../../assets/lordicon/compass.json"),
  heart: require("../../../assets/lordicon/heart.json"),
  user: require("../../../assets/lordicon/user.json"),
  location: require("../../../assets/lordicon/location.json"),
  search: require("../../../assets/lordicon/search.json"),
  sparkles: require("../../../assets/lordicon/sparkles.json"),
  shield: require("../../../assets/lordicon/shield.json"),
  building: require("../../../assets/lordicon/building.json"),
  sliders: require("../../../assets/lordicon/sliders.json"),
};

interface LordiconIconProps {
  name: LordiconName;
  size?: number;
  color?: string;
  loop?: boolean;
  autoPlay?: boolean;
  speed?: number;
}

export function LordiconIcon({
  name,
  size = 24,
  color,
  loop = true,
  autoPlay = true,
  speed = 0.9,
}: LordiconIconProps) {
  const ref = useRef<LottieView>(null);

  useEffect(() => {
    if (autoPlay) {
      ref.current?.play();
    }
  }, [autoPlay]);

  const source = ICONS[name];

  const colorFilters = color
    ? [
        { keypath: "**", color },
      ]
    : undefined;

  return (
    <LottieView
      ref={ref}
      source={source}
      autoPlay={autoPlay}
      loop={loop}
      speed={speed}
      progress={autoPlay ? undefined : 0.5}
      colorFilters={colorFilters}
      style={{ width: size, height: size }}
    />
  );
}

import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const SkeletonCard: React.FC = () => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View className="bg-white rounded-2xl shadow-lg overflow-hidden mx-5 mb-4">
      <Animated.View style={{ opacity }}>
        {/* Image skeleton */}
        <View className="w-full h-40 bg-neutral-200" />

        {/* Content skeleton */}
        <View className="p-4">
          {/* Title */}
          <View className="h-5 bg-neutral-200 rounded mb-3 w-3/4" />

          {/* Organization info */}
          <View className="flex-row items-center mb-3">
            <View className="h-6 w-6 rounded-full bg-neutral-200 mr-2" />
            <View className="h-4 bg-neutral-200 rounded w-32" />
          </View>

          {/* Details */}
          <View className="h-4 bg-neutral-200 rounded mb-2 w-full" />
          <View className="h-4 bg-neutral-200 rounded mb-3 w-2/3" />

          {/* Tags */}
          <View className="flex-row gap-2">
            <View className="h-6 w-16 bg-neutral-200 rounded-full" />
            <View className="h-6 w-20 bg-neutral-200 rounded-full" />
            <View className="h-6 w-18 bg-neutral-200 rounded-full" />
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

export default SkeletonCard;

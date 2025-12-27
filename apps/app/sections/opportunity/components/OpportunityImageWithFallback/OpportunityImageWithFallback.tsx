import React, { useState, useEffect } from "react";
import { View, ViewStyle, ImageProps as RNImageProps, ImageStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Icon, Text } from "@/components";
import { MaterialIconType } from "@/components/ui/foundation/Icon/Icon";
import clsx from "clsx";

interface OpportunityImageWithFallbackProps extends Omit<RNImageProps, "source" | "style"> {
  uri?: string | null;
  className?: string;
  style?: ViewStyle;
  imageStyle?: ImageStyle;
  fallbackClassName?: string;
  fallbackHeight?: number;
  fallbackIcon?: MaterialIconType;
  fallbackText?: string;
  fallbackCategoryName?: string;
  showCategoryBadge?: boolean;
}

export const OpportunityImageWithFallback: React.FC<OpportunityImageWithFallbackProps> = ({
  uri,
  className,
  style,
  imageStyle,
  fallbackClassName,
  fallbackHeight,
  fallbackIcon,
  fallbackText,
  fallbackCategoryName,
  showCategoryBadge = true,
  ...imageProps
}) => {
  const [hasError, setHasError] = useState(false);

  // Reset error state when URI changes
  useEffect(() => {
    setHasError(false);
  }, [uri]);

  // Determine if we should show fallback
  const shouldShowFallback = !uri || hasError;

  // Render fallback placeholder (same as CardImage)
  const renderFallback = () => {
    const height = fallbackHeight || 160;
    const iconSize = height <= 140 ? "text-3xl" : "text-5xl";
    const textSize = height <= 140 ? "text-sm" : "text-lg";
    const isCompact = height <= 140;

    return (
      <View className="relative">
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          colors={["#0EA5E9", "#1E3A8A"]}
          style={[
            {
              width: "100%",
              height,
              justifyContent: "center",
              alignItems: "center",
            },
            style,
          ]}
          className={clsx(fallbackClassName)}
        >
          {/* Icon */}
          {fallbackIcon && (
            <View className="items-center">
              <Icon name={fallbackIcon} className={`text-white ${iconSize}`} />
            </View>
          )}

          {/* Text (Organization Name) */}
          {fallbackText && (
            <Text
              className={`text-white ${textSize} font-bold text-center px-4 mt-2`}
              numberOfLines={2}
            >
              {fallbackText}
            </Text>
          )}
        </LinearGradient>

        {/* Category Badge - show if requested */}
        {showCategoryBadge && fallbackCategoryName && (
          <View className="absolute top-2 right-2">
            <View className="bg-white/90 px-3 py-1 rounded-full">
              <Text className="text-xs font-semibold text-primary">{fallbackCategoryName}</Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  if (shouldShowFallback) {
    return renderFallback();
  }

  return (
    <View style={style} className={clsx("overflow-hidden", className)}>
      <Image
        source={{ uri }}
        style={imageStyle}
        className={clsx("w-full h-full")}
        onError={() => setHasError(true)}
        {...imageProps}
      />
    </View>
  );
};

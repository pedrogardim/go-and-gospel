import React from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Text, Icon } from "@/components";
import { useTranslation } from "react-i18next";
import { VolunteerSkillDB } from "@/user/domain/VolunteerSkillDB";

interface CardImageProps {
  imageUri: string | undefined;
  variant: "visitor" | "volunteer" | "organization";
  matchScore?: number;
  isActive?: boolean;
  className?: string;
  requirements?: number[];
  organizationName?: string;
  skills?: VolunteerSkillDB[];
  size?: "default" | "compact";
}

export const CardImage = React.memo<CardImageProps>(
  ({
    imageUri,
    variant,
    matchScore,
    isActive,
    className = "w-full h-40",
    requirements,
    organizationName,
    skills = [],
    size = "default",
  }) => {
    const { t } = useTranslation();
    const isCompact = size === "compact";

    // Get primary requirement for fallback display
    const primaryRequirementId = requirements?.[0];
    const requirementData = primaryRequirementId
      ? skills.find((skill) => skill.id === primaryRequirementId)
      : null;

    // Render fallback when no image
    const renderFallback = (showCategoryBadge = true) => {
      const containerClass = isCompact ? "h-full aspect-square rounded-xl" : "w-full h-40";
      const iconSize = isCompact ? "text-3xl" : "text-5xl";
      const textSize = isCompact ? "text-xs" : "text-lg";

      return (
        <View className="relative">
          <LinearGradient
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            colors={["#0EA5E9", "#1E3A8A"]}
            className={`${containerClass} items-center justify-center`}
          >
            {/* Icon */}
            {requirementData && (
              <View className="items-center">
                <Icon name={requirementData.icon} className={`text-white ${iconSize}`} />
              </View>
            )}

            {/* Label/Type - compact shows requirement name under icon; default shows org name */}
            {isCompact && requirementData && (
              <Text className="text-white text-[10px] font-normal" numberOfLines={1}>
                {requirementData.skill_name}
              </Text>
            )}
            {/* Organization Name - only show in default size */}
            {!isCompact && organizationName && (
              <Text
                className={`text-white ${textSize} font-bold text-center px-4`}
                numberOfLines={2}
              >
                {organizationName}
              </Text>
            )}
          </LinearGradient>

          {/* Category Badge - only show if requested and not compact */}
          {!isCompact && showCategoryBadge && requirementData && (
            <View className="absolute top-2 right-2">
              <View className="bg-white/90 px-3 py-1 rounded-full">
                <Text className="text-xs font-semibold text-primary">
                  {requirementData.skill_name}
                </Text>
              </View>
            </View>
          )}
        </View>
      );
    };

    if (variant === "visitor") {
      if (!imageUri) return renderFallback();

      return (
        <View className="relative">
          <Image source={{ uri: imageUri }} className="w-full h-40" />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.5)"]}
            className="absolute inset-0"
          />
        </View>
      );
    }

    if (variant === "organization") {
      const imageClass = isCompact ? "h-full aspect-square rounded-xl" : "w-full h-40";
      const badgePadding = isCompact ? "px-2 py-0.5" : "px-3 py-1";
      const badgeTextSize = isCompact ? "text-[8px]" : "text-xs";
      const badgePosition = isCompact ? "top-1 right-1" : "top-2 right-2";

      if (!imageUri) {
        return (
          <View className="relative">
            {renderFallback(false)}
            {/* Do not overlay status badge on compact thumbnail */}
            {!isCompact && (
              <View className={`absolute ${badgePosition}`}>
                <View
                  className={`${badgePadding} rounded-full ${
                    isActive ? "bg-green-500" : "bg-neutral-400"
                  }`}
                >
                  <Text className={`text-white ${badgeTextSize} font-bold`}>
                    {isActive
                      ? t("home.card.active", "Active")
                      : t("home.card.inactive", "Inactive")}
                  </Text>
                </View>
              </View>
            )}
          </View>
        );
      }

      return (
        <View className="relative">
          <Image source={{ uri: imageUri }} className={imageClass} />
          {!isCompact && (
            <View className={`absolute ${badgePosition}`}>
              <View
                className={`${badgePadding} rounded-full ${
                  isActive ? "bg-green-500" : "bg-neutral-400"
                }`}
              >
                <Text className={`text-white ${badgeTextSize} font-bold`}>
                  {isActive ? t("home.card.active", "Active") : t("home.card.inactive", "Inactive")}
                </Text>
              </View>
            </View>
          )}
        </View>
      );
    }

    // Volunteer variant
    if (!imageUri) {
      return (
        <View className="relative">
          {renderFallback(matchScore === undefined || matchScore <= 70)}
          {matchScore !== undefined && matchScore > 70 && (
            <View className="absolute bottom-2 right-2 bg-accent px-3 py-1 rounded-full flex-row items-center">
              <MaterialCommunityIcons name="star" size={14} color="#FFFFFF" />
              <Text className="text-white text-xs font-bold ml-1">
                {t("home.card.highMatch", "High Match")}
              </Text>
            </View>
          )}
        </View>
      );
    }

    return (
      <View className="relative">
        <Image source={{ uri: imageUri }} className="w-full h-40" />
        {matchScore !== undefined && matchScore > 70 && (
          <View className="absolute bottom-2 right-2 bg-accent px-3 py-1 rounded-full flex-row items-center">
            <MaterialCommunityIcons name="star" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold ml-1">
              {t("home.card.highMatch", "High Match")}
            </Text>
          </View>
        )}
      </View>
    );
  }
);

CardImage.displayName = "CardImage";

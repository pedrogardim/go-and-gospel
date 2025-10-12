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
  }) => {
    const { t } = useTranslation();

    // Get primary requirement for fallback display
    const primaryRequirementId = requirements?.[0];
    const requirementData = primaryRequirementId
      ? skills.find((skill) => skill.id === primaryRequirementId)
      : null;

    // Render fallback when no image
    const renderFallback = (showCategoryBadge = true) => {
      return (
        <View className="relative">
          <LinearGradient
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            colors={["#0EA5E9", "#1E3A8A"]}
            className="w-full h-40 items-center justify-center"
          >
            {/* Icon */}
            {requirementData && (
              <View className="items-center mb-2">
                <Icon name={requirementData.icon} className="text-white text-5xl" />
              </View>
            )}

            {/* Organization Name */}
            {organizationName && (
              <Text className="text-white text-lg font-bold text-center px-4" numberOfLines={2}>
                {organizationName}
              </Text>
            )}
          </LinearGradient>

          {/* Category Badge - only show if requested */}
          {showCategoryBadge && requirementData && (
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
      if (!imageUri) {
        return (
          <View className="relative">
            {renderFallback(false)}
            {/* Active/inactive status badge */}
            <View className="absolute top-2 right-2">
              <View
                className={`px-3 py-1 rounded-full ${isActive ? "bg-green-500" : "bg-neutral-400"}`}
              >
                <Text className="text-white text-xs font-bold">
                  {isActive ? t("home.card.active", "Active") : t("home.card.inactive", "Inactive")}
                </Text>
              </View>
            </View>
          </View>
        );
      }

      return (
        <View className="relative">
          <Image source={{ uri: imageUri }} className="w-full h-40" />
          <View className="absolute top-2 right-2">
            <View
              className={`px-3 py-1 rounded-full ${isActive ? "bg-green-500" : "bg-neutral-400"}`}
            >
              <Text className="text-white text-xs font-bold">
                {isActive ? t("home.card.active", "Active") : t("home.card.inactive", "Inactive")}
              </Text>
            </View>
          </View>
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

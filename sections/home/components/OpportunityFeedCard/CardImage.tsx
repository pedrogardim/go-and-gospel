import React from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Text } from "@/components";
import { useTranslation } from "react-i18next";

interface CardImageProps {
  imageUri: string | undefined;
  variant: "visitor" | "volunteer" | "organization";
  matchScore?: number;
  isActive?: boolean;
  className?: string;
}

export const CardImage = React.memo<CardImageProps>(
  ({ imageUri, variant, matchScore, isActive, className = "w-full h-40" }) => {
    const { t } = useTranslation();

    if (variant === "visitor") {
      return (
        <View className="relative">
          <Image source={{ uri: imageUri }} className="w-full h-40" />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.5)"]}
            className="absolute inset-0"
          />
          {/* <View className="absolute inset-0 items-center justify-center">
            <View className="bg-white/90 rounded-full p-3">
              <MaterialCommunityIcons name="lock" size={24} color="#1E3A8A" />
            </View>
          </View> */}
        </View>
      );
    }

    if (variant === "organization") {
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
    return (
      <View className="relative">
        <Image source={{ uri: imageUri }} className={className} />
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

import React from "react";
import { TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";

interface CardActionsProps {
  variant: "visitor" | "volunteer" | "organization";
  onApply?: (e: any) => void;
  onFavorite?: (e: any) => void;
  onEdit?: (e: any) => void;
  onViewCandidates?: (e: any) => void;
  onToggleActive?: (e: any) => void;
  isFavorited?: boolean;
  isActive?: boolean;
}

export const CardActions = React.memo<CardActionsProps>(
  ({
    variant,
    onApply,
    onFavorite,
    onEdit,
    onViewCandidates,
    onToggleActive,
    isFavorited = false,
    isActive = true,
  }) => {
    const { t } = useTranslation();

    if (variant === "visitor") {
      return (
        <TouchableOpacity
          onPress={onApply}
          className="bg-secondary py-2 rounded-full items-center"
          accessibilityLabel={t("home.card.signupToApply", "Sign up to apply")}
          accessibilityRole="button"
        >
          <Text className="text-white font-semibold">{t("home.card.apply", "Apply")}</Text>
        </TouchableOpacity>
      );
    }

    if (variant === "volunteer") {
      return (
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={onApply}
            className="flex-1 bg-secondary py-2 rounded-full items-center"
            accessibilityLabel={t("home.card.apply", "Apply")}
            accessibilityRole="button"
          >
            <Text className="text-white font-semibold">{t("home.card.apply", "Apply")}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onFavorite}
            className="bg-neutral-100 w-10 h-10 rounded-full items-center justify-center"
            accessibilityLabel={
              isFavorited
                ? t("home.card.unfavorite", "Unfavorite")
                : t("home.card.favorite", "Favorite")
            }
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name={isFavorited ? "heart" : "heart-outline"}
              size={20}
              color={isFavorited ? "#F59E0B" : "#6B7280"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-neutral-100 w-10 h-10 rounded-full items-center justify-center"
            accessibilityLabel={t("home.card.share", "Share")}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="share-variant" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      );
    }

    // Organization variant
    return (
      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={onViewCandidates}
          className="flex-1 bg-secondary py-2 rounded-full items-center"
          accessibilityLabel={t("home.card.viewApplicants", "View Applicants")}
          accessibilityRole="button"
        >
          <Text className="text-white font-semibold text-sm">
            {t("home.card.viewApplicants", "View Applicants")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onEdit}
          className="bg-neutral-100 w-10 h-10 rounded-full items-center justify-center"
          accessibilityLabel={t("home.card.edit", "Edit")}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="pencil" size={20} color="#1E3A8A" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onToggleActive}
          className="bg-neutral-100 w-10 h-10 rounded-full items-center justify-center"
          accessibilityLabel={t("home.card.pause", "Pause")}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name={isActive ? "pause" : "play"} size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>
    );
  }
);

CardActions.displayName = "CardActions";

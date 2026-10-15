import React from "react";
import { TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { Button, Text } from "@/components";
import { Application, ApplicationStatus } from "@/application/domain/Application";

interface CardActionsProps {
  variant: "visitor" | "volunteer" | "organization";
  onApply?: (e: any) => void;
  onFavorite?: (e: any) => void;
  onEdit?: (e: any) => void;
  onViewCandidates?: (e: any) => void;
  onToggleActive?: (e: any) => void;
  isFavorited?: boolean;
  isActive?: boolean;
  userApplication?: Application | null;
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
    userApplication,
  }) => {
    const { t } = useTranslation();
    const router = useRouter();

    // Determine application button state for volunteer variant
    const getApplicationButton = () => {
      if (!userApplication) {
        return {
          label: t("home.card.apply", "Apply"),
          icon: "handshake" as const,
          variant: "primary" as const,
          onPress: () => {
            // onApply receives event but Button's onPress doesn't
            onApply?.({ stopPropagation: () => {} } as any);
          },
          disabled: false,
        };
      }

      if (userApplication.status === ApplicationStatus.Pending) {
        return {
          label: t("opportunity.details.actions.applicationPending", "Candidatura Pendente"),
          icon: "clock-outline" as const,
          variant: "secondary" as const,
          onPress: () => {
            // Navigate to opportunity details when clicked
            router.push(`/opportunity/${userApplication.opportunity_id}`);
          },
          disabled: false,
        };
      }

      if (userApplication.status === ApplicationStatus.Approved) {
        return {
          label: t("opportunity.details.actions.applicationApproved", "Você Foi Aprovado!"),
          icon: "check-circle" as const,
          variant: "success" as const,
          onPress: () => {
            // Navigate to application detail
            router.push(`/applications/${userApplication.id}`);
          },
          disabled: false,
        };
      }

      return {
        label: t("home.card.apply", "Apply"),
        icon: "handshake" as const,
        variant: "primary" as const,
        onPress: () => {
          // onApply receives event but Button's onPress doesn't
          onApply?.({ stopPropagation: () => {} } as any);
        },
        disabled: false,
      };
    };

    if (variant === "visitor") {
      return (
        <Button
          label={t("home.card.apply", "Apply")}
          variant="primary"
          size="small"
          testID="apply-opportunity"
          onPress={() => {
            // onApply receives event but Button's onPress doesn't
            onApply?.({ stopPropagation: () => {} } as any);
          }}
          block
        />
      );
    }

    if (variant === "volunteer") {
      const applicationButton = getApplicationButton();

      return (
        <View className="flex-row gap-2">
          <Button
            label={applicationButton.label}
            icon={applicationButton.icon}
            variant={applicationButton.variant}
            size="small"
            onPress={applicationButton.onPress}
            disabled={applicationButton.disabled}
            testID="apply-opportunity"
            className="flex-1"
            block
          />

          <TouchableOpacity
            onPress={onFavorite}
            testID="explore-favorite"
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
          testID="opportunity-edit"
          className="bg-neutral-100 w-10 h-10 rounded-full items-center justify-center"
          accessibilityLabel={t("home.card.edit", "Edit")}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="pencil" size={20} color="#1E3A8A" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onToggleActive}
          testID="org-toggle-active"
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

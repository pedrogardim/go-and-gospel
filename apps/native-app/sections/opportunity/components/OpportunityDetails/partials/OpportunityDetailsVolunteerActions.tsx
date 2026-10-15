import { View, Alert, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Button, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useUserStore } from "@/user/store/useUserStore";
import { useAuthStore } from "@/auth/store/useAuthStore";
import { useToggleFavorite } from "@/opportunity/application/useToggleFavorite";
import { useUserFavorites } from "@/opportunity/application/useUserFavorites";
import { shareOpportunity } from "@/opportunity/utils/sharing";
import { useModal } from "@/auth/context/modalContext";
import { useUserVariant } from "@/user/application/useUserVariant";

interface OpportunityDetailsVolunteerActionsProps {
  opportunity: Opportunity;
  userApplication?: Application | null;
}

export const OpportunityDetailsVolunteerActions = ({
  opportunity,
  userApplication,
}: OpportunityDetailsVolunteerActionsProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const { session } = useAuthStore();
  const { isFavorited: checkIsFavorited } = useUserFavorites();
  const toggleFavoriteMutation = useToggleFavorite();
  const { openApplicationModal, openAuthGate } = useModal();
  const variant = useUserVariant();

  const isFavorited = checkIsFavorited(opportunity.id);

  const handleApply = async () => {
    // For visitors, show AuthGate modal
    if (variant === "visitor" || !session || !user?.id) {
      openAuthGate("protected-route");
      return;
    }
    // For authenticated volunteers, open application modal
    if (opportunity) {
      openApplicationModal(opportunity);
    }
  };

  const handleShare = async () => {
    await shareOpportunity(opportunity);
  };

  const handleFavorite = () => {
    if (!session || !user?.id) {
      Alert.alert("Faça login para continuar");
      router.push("/onboarding/auth/login" as any);
      return;
    }
    toggleFavoriteMutation.mutate({
      opportunityId: opportunity.id,
      currentFavorited: isFavorited,
    });
  };

  // Determine application button state
  const getApplicationButton = () => {
    if (!userApplication) {
      // For visitors, always allow clicking to show auth modal, even if opportunity is disabled
      const isOpportunityDisabled =
        !opportunity.active ||
        (opportunity.vacancies !== undefined &&
          opportunity.vacancies !== null &&
          opportunity.vacancies <= 0);

      return {
        label: t("opportunity.details.actions.apply"),
        icon: "handshake" as const,
        variant: "primary" as const,
        onPress: handleApply,
        // Only disable if not visitor and opportunity is disabled
        disabled: variant !== "visitor" && isOpportunityDisabled,
      };
    }

    if (userApplication.status === ApplicationStatus.Pending) {
      return {
        label: t("opportunity.details.actions.applicationPending"),
        icon: "clock-outline" as const,
        variant: "secondary" as const,
        onPress: () => Alert.alert(t("opportunity.details.messages.applicationPending")),
        disabled: false,
      };
    }

    if (userApplication.status === ApplicationStatus.Approved) {
      return {
        label: t("opportunity.details.actions.applicationApproved"),
        icon: "check-circle" as const,
        variant: "success" as const,
        onPress: () => router.push(`/applications/${userApplication.id}`),
        disabled: false,
      };
    }

    return {
      label: t("opportunity.details.actions.apply"),
      icon: "handshake" as const,
      variant: "primary" as const,
      onPress: handleApply,
      disabled: false,
    };
  };

  const applicationButton = getApplicationButton();

  return (
    <View className="w-full gap-y-3 mt-4 mb-6">
      {/* Primary CTA - Full Width with Enhanced Style */}
      <Button
        label={applicationButton.label}
        icon={applicationButton.icon}
        variant={applicationButton.variant}
        onPress={applicationButton.onPress}
        disabled={applicationButton.disabled}
        testID="apply-opportunity"
      />

      {/* Small text for non-logged users */}
      {variant === "visitor" && (
        <Text className="text-center text-neutral-500 my-2">
          {t("opportunity.details.messages.loginToApply", "Faça login para se candidatar")}
        </Text>
      )}

      {/* Secondary CTAs - Side by Side */}
      <View className="flex-row space-x-2">
        <TouchableOpacity
          onPress={handleFavorite}
          testID="explore-favorite"
          className={`flex-1 mr-2 flex-row items-center justify-center rounded-full border-2 py-2 pl-9 pr-7 min-h-[44px] ${
            isFavorited ? "border-amber-500" : "border-primary"
          }`}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name={isFavorited ? "heart" : "heart-outline"}
            size={20}
            color={isFavorited ? "#F59E0B" : "#1E3A8A"}
          />
          <Text
            className={`ml-2 font-bold text-base flex-1 ${
              isFavorited ? "text-amber-500" : "text-primary"
            }`}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {isFavorited
              ? t("home.card.unfavorite", "Remover dos favoritos")
              : t("home.card.favorite", "Favorito")}
          </Text>
        </TouchableOpacity>
        <Button
          className="flex-1"
          label={t("opportunity.details.actions.share")}
          icon="share-variant"
          variant="secondary"
          onPress={handleShare}
          testID="opportunity-share"
        />
      </View>
    </View>
  );
};

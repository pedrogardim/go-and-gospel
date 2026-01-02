import { View, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useUserStore } from "@/user/store/useUserStore";
import { useAuthStore } from "@/auth/store/useAuthStore";
import { useSaveOpportunity } from "@/opportunity/application/useSaveOpportunity";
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
  const { isSaved, toggleSave } = useSaveOpportunity(opportunity.id);
  const { openApplicationModal, openAuthGate } = useModal();
  const variant = useUserVariant();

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

  const handleSave = () => {
    if (!session || !user?.id) {
      Alert.alert("Faça login para continuar");
      router.push("/onboarding/auth/login" as any);
      return;
    }
    toggleSave();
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
      />

      {/* Small text for non-logged users */}
      {variant === "visitor" && (
        <Text className="text-center text-neutral-500 my-2">
          {t("opportunity.details.messages.loginToApply", "Faça login para se candidatar")}
        </Text>
      )}

      {/* Secondary CTAs - Side by Side */}
      <View className="flex-row space-x-2">
        <Button
          className="flex-1 mr-2"
          label={
            isSaved ? t("opportunity.details.actions.saved") : t("opportunity.details.actions.save")
          }
          icon={isSaved ? "bookmark" : "bookmark-outline"}
          variant="secondary"
          onPress={handleSave}
        />
        <Button
          className="flex-1"
          label={t("opportunity.details.actions.share")}
          icon="share-variant"
          variant="secondary"
          onPress={handleShare}
        />
      </View>
    </View>
  );
};

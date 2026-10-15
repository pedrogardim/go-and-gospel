import { View, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { shareOpportunity } from "@/opportunity/utils/sharing";

interface OpportunityDetailsOrgActionsProps {
  opportunity: Opportunity;
  applications: Application[];
}

export const OpportunityDetailsOrgActions = ({
  opportunity,
  applications,
}: OpportunityDetailsOrgActionsProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  const applicantsCount = applications.length;
  const approvedCount = applications.filter(
    (app) => app.status === ApplicationStatus.Approved
  ).length;
  const slotsRemaining =
    opportunity.vacancies !== undefined && opportunity.vacancies !== null
      ? Math.max(0, opportunity.vacancies - approvedCount)
      : null;

  const handleViewApplicants = () => {
    router.push(`/applications?opportunityId=${opportunity.id}`);
  };

  const handleEdit = () => {
    router.push(`/opportunity/edit/${opportunity.id}`);
  };

  const handleShare = async () => {
    await shareOpportunity(opportunity);
  };

  // Smart metrics message
  const getSmartMessage = () => {
    if (applicantsCount === 0) {
      return {
        text: t("opportunity.details.org.noApplicantsShort"),
        showMetrics: false,
      };
    }
    if (applicantsCount >= 1 && applicantsCount <= 5) {
      return {
        text: t("opportunity.details.org.fewApplicants", { count: applicantsCount }),
        showMetrics: true,
      };
    }
    return {
      text: t("opportunity.details.org.manyApplicants", { count: applicantsCount }),
      showMetrics: true,
    };
  };

  const smartMessage = getSmartMessage();

  return (
    <View className="my-2">
      {/* Button Hierarchy - Buttons FIRST */}
      <View className="gap-y-3 mb-4">
        {/* Primary CTA - Full Width */}
        <Button
          className="w-full"
          label={t("opportunity.details.actions.viewApplicants")}
          icon="account-group"
          variant="primary"
          onPress={handleViewApplicants}
        />

        {/* Secondary CTAs - Side by Side */}
        <View className="flex-row gap-x-2">
          <Button
            className="flex-1 mr-2"
            label={t("opportunity.details.actions.edit")}
            icon="pencil"
            variant="secondary"
            onPress={handleEdit}
            testID="opportunity-edit"
          />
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

      {/* Smart Metrics Banner - BELOW Buttons with Softer Style */}
      <View
        className="bg-yellow-50 rounded-lg p-3 mb-4"
        style={{ borderLeftWidth: 4, borderLeftColor: "#F59E0B" }}
      >
        <Text className="text-sm font-normal text-amber-900">{smartMessage.text}</Text>

        {/* Show urgency if slots remaining */}
        {slotsRemaining !== null && slotsRemaining > 0 && applicantsCount > 0 && (
          <Text className="text-sm text-orange-600 font-medium mt-1">
            ⏰ {t("opportunity.details.org.slotsRemaining", { count: slotsRemaining })}
          </Text>
        )}

        {/* Show detailed metrics only if there are applicants */}
        {smartMessage.showMetrics && (
          <View className="flex-row justify-around mt-3 pt-3 border-t border-yellow-200">
            <View className="items-center">
              <Text className="text-xl font-bold text-blue-600">{applicantsCount}</Text>
              <Text className="text-xs text-neutral-600">
                {t("opportunity.details.metrics.applicants")}
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-xl font-bold text-green-600">{approvedCount}</Text>
              <Text className="text-xs text-neutral-600">
                {t("opportunity.details.metrics.approved")}
              </Text>
            </View>
            {slotsRemaining !== null && (
              <View className="items-center">
                <Text className="text-xl font-bold text-orange-600">{slotsRemaining}</Text>
                <Text className="text-xs text-neutral-600">
                  {t("opportunity.details.metrics.remaining")}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

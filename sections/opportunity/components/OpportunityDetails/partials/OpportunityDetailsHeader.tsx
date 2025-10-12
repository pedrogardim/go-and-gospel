import { TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import { Icon, Text, IconButton } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";

interface OpportunityDetailsHeaderProps {
  opportunity: Opportunity;
  isOwner?: boolean;
  onEdit?: () => void;
}

export const OpportunityDetailsHeader = ({
  opportunity,
  isOwner,
  onEdit,
}: OpportunityDetailsHeaderProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { title, profiles_organizations, approved } = opportunity;

  return (
    <View className="mb-2">
      {/* Header with Kebab Menu */}
      <View className="flex-row justify-between items-start mb-2">
        {/* Title - Black color, better line height */}
        <Text
          className="text-2xl font-bold flex-1 mr-2 text-neutral-900"
          style={{ lineHeight: 32 }}
        >
          {title}
        </Text>

        {/* Kebab Menu for Owner */}
        {isOwner && onEdit && (
          <IconButton
            icon="dots-vertical"
            className="text-neutral-500"
            size="small"
            onPress={onEdit}
          />
        )}
      </View>

      {/* Organization Info with Verification Badge */}
      <View className="flex-row items-center flex-wrap">
        <TouchableOpacity
          onPress={() => router.push(`/profile/${profiles_organizations?.user_id}`)}
          className="flex-row items-center"
        >
          <Icon name="domain" className="text-neutral-500 text-base mr-1.5" />
          <Text className="text-sm text-neutral-600 font-normal mr-1">
            {t("opportunity.details.organization")}:
          </Text>
          <Text
            className="text-sm text-neutral-600 font-semibold"
            style={{ textDecorationLine: "underline" }}
          >
            {profiles_organizations?.org_name}
          </Text>
        </TouchableOpacity>

        {/* Verification Badge (with proper spacing) */}
        {isOwner && approved && (
          <>
            <View className="mx-2 h-4 w-px bg-neutral-300" />
            <View className="bg-green-100 px-2 py-1 rounded">
              <Text className="text-green-700 text-xs font-medium">✓ Verificada</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

// Export function to get status badge for carousel overlay
export const getOpportunityStatusBadge = (opportunity: Opportunity, t: any) => {
  const { active, vacancies, start_date } = opportunity;

  if (!active) {
    return { label: t("opportunity.details.status.inactive"), color: "#9CA3AF" };
  }
  if (vacancies !== undefined && vacancies !== null && vacancies <= 0) {
    return { label: t("opportunity.details.status.filled"), color: "#EF4444" };
  }
  if (start_date) {
    const daysUntilStart = dayjs(start_date as Date).diff(dayjs(), "day");
    if (daysUntilStart <= 3 && daysUntilStart >= 0) {
      return { label: t("opportunity.details.status.lastDays"), color: "#F59E0B" };
    }
  }
  return { label: t("opportunity.details.status.active"), color: "#10B981" };
};

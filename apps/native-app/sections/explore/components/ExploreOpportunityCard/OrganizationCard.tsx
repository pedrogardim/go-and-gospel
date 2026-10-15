import React from "react";
import { TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { CardImage } from "./CardImage";

interface OrganizationCardProps {
  opportunity: Opportunity;
  formattedDate: string;
  applicantsCount: number;
  newApplicantsCount: number;
  showCandidates: boolean;
  onPress: () => void;
  onViewCandidates: (e: any) => void;
  onEdit: (e: any) => void;
  onToggleActive?: (e: any) => void;
  className?: string;
}

export const OrganizationCard = React.memo<OrganizationCardProps>(
  ({
    opportunity,
    formattedDate,
    applicantsCount,
    newApplicantsCount,
    showCandidates,
    onPress,
    onViewCandidates,
    onEdit,
    onToggleActive,
    className = "",
  }) => {
    const { t } = useTranslation();
    const { skills } = useVolunteerSkills();

    // Determine applicants count style
    const getApplicantsStyle = () => {
      if (applicantsCount === 0) {
        return "text-neutral-500 text-sm";
      } else if (applicantsCount < 5) {
        return "text-[#4A90E2] text-base font-bold";
      } else {
        return "text-[#F5A623] text-base font-bold";
      }
    };

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        accessibilityLabel={opportunity.title}
        accessibilityRole="button"
        className={`bg-white rounded-xl p-3 flex-row h-[76px] ${className}`}
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        {/* Left Section - Thumbnail */}
        <View className="mr-4">
          <CardImage
            imageUri={opportunity.images?.[0]}
            variant="organization"
            isActive={opportunity.active}
            requirements={opportunity.requirements}
            organizationName={opportunity.profiles_organizations?.org_name}
            skills={skills}
            size="compact"
          />
        </View>

        {/* Center Section - Content */}
        <View className="flex-1 justify-between">
          {/* Title */}
          <Text className="text-neutral-900 font-semibold text-lg" numberOfLines={1}>
            {opportunity.title}
          </Text>

          {/* Metadata Row */}
          <View className="flex-row items-center gap-3 mt-2">
            {/* Applicants Count */}
            <TouchableOpacity
              onPress={onViewCandidates}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel={t("home.card.viewApplicants", "View Applicants")}
              className="flex-row items-center gap-1"
            >
              <MaterialCommunityIcons name="account-multiple" size={16} color="#6B7280" />
              <Text className={getApplicantsStyle()}>
                {applicantsCount} {t("home.card.applicants", "Applicants")}
              </Text>
            </TouchableOpacity>

            {/* Date */}
            <View className="flex-row items-center gap-1">
              <MaterialCommunityIcons name="calendar-today" size={16} color="#6B7280" />
              <Text className="text-neutral-500 text-sm">{formattedDate}</Text>
            </View>
          </View>
        </View>

        {/* Right Section - Actions */}
        <View className="items-end justify-between ml-2">
          {/* Status Badge */}
          <View
            className={`px-2 py-1 rounded-md ${
              opportunity.active ? "bg-green-500" : "bg-yellow-500"
            }`}
          >
            <Text className="text-white text-xs font-bold">
              {opportunity.active
                ? t("home.card.active", "Active")
                : t("home.card.paused", "Paused")}
            </Text>
          </View>

          {/* Action Icons */}
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={onEdit}
              testID="opportunity-edit"
              activeOpacity={0.6}
              accessibilityLabel={t("home.card.edit", "Edit")}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="pencil" size={20} color="#6B7280" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onToggleActive}
              testID="org-toggle-active"
              activeOpacity={0.6}
              accessibilityLabel={t("home.card.pause", "Pause")}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons
                name={opportunity.active ? "pause-circle-outline" : "play-circle-outline"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

OrganizationCard.displayName = "OrganizationCard";

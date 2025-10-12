import React from "react";
import { TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { CardImage } from "./CardImage";
import { CardActions } from "./CardActions";
import { ProgressBar } from "./ProgressBar";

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

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        accessibilityLabel={opportunity.title}
        accessibilityRole="button"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 5,
        }}
      >
        <View className={`bg-white rounded-3xl shadow-lg overflow-hidden ${className}`}>
          <CardImage
            imageUri={opportunity.images?.[0]}
            variant="organization"
            isActive={opportunity.active}
            requirements={opportunity.requirements}
            organizationName={opportunity.profiles_organizations?.org_name}
            skills={skills}
          />

          <View className="p-4">
            <Text className="text-lg font-bold text-neutral-800 mb-3" numberOfLines={2}>
              {opportunity.title}
            </Text>

            {/* Metrics */}
            <View className="flex-row items-center mb-2">
              <MaterialCommunityIcons name="account-multiple" size={16} color="#0EA5E9" />
              <Text className="text-sm text-neutral-700 ml-1">
                {applicantsCount} {t("home.card.applicants", "Applicants")}
              </Text>
              {newApplicantsCount > 0 && (
                <View className="bg-secondary px-2 py-0.5 rounded-full ml-2">
                  <Text className="text-white text-xs font-bold">
                    {newApplicantsCount} {t("home.card.new", "new")}
                  </Text>
                </View>
              )}
            </View>

            {opportunity.vacancies && (
              <ProgressBar current={applicantsCount} total={opportunity.vacancies} />
            )}

            <View className="flex-row items-center mb-3">
              <MaterialCommunityIcons name="calendar" size={14} color="#6B7280" />
              <Text className="text-sm text-neutral-500 ml-1">{formattedDate}</Text>
            </View>

            <Text className="text-sm text-neutral-600 mb-3" numberOfLines={2}>
              {opportunity.description}
            </Text>

            <CardActions
              variant="organization"
              onViewCandidates={onViewCandidates}
              onEdit={onEdit}
              onToggleActive={onToggleActive}
              isActive={opportunity.active}
            />

            {/* Expandable candidates section */}
            {showCandidates && (
              <View className="mt-3 pt-3 border-t border-neutral-200">
                <Text className="text-sm text-neutral-600">
                  {t("home.card.candidatesList", "Candidates list would appear here")}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

OrganizationCard.displayName = "OrganizationCard";

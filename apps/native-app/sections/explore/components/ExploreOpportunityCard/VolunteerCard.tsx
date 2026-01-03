import React from "react";
import { TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Application } from "@/application/domain/Application";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { CardImage } from "./CardImage";
import { OrganizationHeader } from "./OrganizationHeader";
import { CardMetadata } from "./CardMetadata";
import { RequirementTags } from "./RequirementTags";
import { CardActions } from "./CardActions";

interface VolunteerCardProps {
  opportunity: Opportunity;
  variant: "visitor" | "volunteer";
  distance: string;
  onPress: () => void;
  // Volunteer-specific props (optional)
  matchScore?: number;
  formattedDate?: string;
  isFavorited?: boolean;
  onFavorite?: (e: any) => void;
  onApply?: (e: any) => void;
  userApplication?: Application | null;
  className?: string;
}

export const VolunteerCard = React.memo<VolunteerCardProps>(
  ({
    opportunity,
    variant,
    distance,
    onPress,
    matchScore,
    formattedDate,
    isFavorited = false,
    onFavorite,
    onApply,
    userApplication,
    className = "",
  }) => {
    const { t } = useTranslation();
    const { skills } = useVolunteerSkills();
    const isVolunteer = variant === "volunteer";
    const isVisitor = variant === "visitor";

    // Accessibility label
    const accessibilityLabel = isVisitor
      ? `${opportunity.title}. ${t("home.card.signupToView", "Sign up to view")}`
      : opportunity.title;

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        className="rounded-3xl overflow-hidden"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 5,
        }}
      >
        <View className="bg-white">
          <CardImage
            imageUri={opportunity.images?.[0] || opportunity.profiles_organizations?.photo_url}
            variant={variant}
            matchScore={isVolunteer ? matchScore : undefined}
            requirements={opportunity.requirements}
            organizationName={opportunity.profiles_organizations?.org_name}
            skills={skills}
          />

          <View className="p-4">
            {/* Title */}
            <Text className="text-lg font-bold text-neutral-800 mb-2" numberOfLines={2}>
              {opportunity.title}
            </Text>

            {/* Organization Info */}
            {isVolunteer && opportunity.profiles_organizations ? (
              <OrganizationHeader
                orgName={opportunity.profiles_organizations.org_name}
                orgPhotoUrl={opportunity.profiles_organizations.photo_url}
                isVerified={opportunity.profiles_organizations.is_verified}
              />
            ) : isVisitor ? (
              <View className="flex-row items-center mb-2">
                <View className="bg-secondary/20 px-2 py-1 rounded mr-2">
                  <Text className="text-xs text-secondary font-semibold">
                    {t("home.card.mission", "Mission")}
                  </Text>
                </View>
                {opportunity.profiles_organizations && (
                  <Text className="text-sm text-neutral-600 flex-1" numberOfLines={1}>
                    {opportunity.profiles_organizations.org_name}
                  </Text>
                )}
              </View>
            ) : null}

            {/* Metadata */}
            {isVolunteer && formattedDate ? (
              <CardMetadata
                distance={distance}
                date={formattedDate}
                duration={opportunity.duration}
              />
            ) : isVisitor && distance ? (
              <View className="flex-row items-center mb-2">
                <MaterialCommunityIcons name="map-marker" size={14} color="#6B7280" />
                <Text className="text-sm text-neutral-500 ml-1">
                  {distance} {t("home.card.fromYou", "from you")}
                </Text>
              </View>
            ) : null}

            {/* Description */}
            <Text className="text-sm text-neutral-600 mb-3" numberOfLines={isVisitor ? 2 : 3}>
              {opportunity.description}
            </Text>

            {/* Requirement Tags - Only for volunteers */}
            {isVolunteer && (
              <RequirementTags
                requirements={opportunity.requirements || []}
                matchScore={matchScore}
              />
            )}

            {/* Actions */}
            <CardActions
              variant={variant}
              onApply={onApply}
              onFavorite={isVolunteer ? onFavorite : undefined}
              isFavorited={isVolunteer ? isFavorited : undefined}
              userApplication={isVolunteer ? userApplication : undefined}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

VolunteerCard.displayName = "VolunteerCard";

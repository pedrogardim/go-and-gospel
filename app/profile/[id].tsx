import React from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import colors from "tailwindcss/colors";
import dayjs from "dayjs";

import { Container, Icon, Tag, TagCloud, Text, UserPhoto } from "@/components";
import { ProfileOptions } from "@/user/components/ProfileOptions";
import { getPublicProfileOptions } from "@/user/domain/profileOptions";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useLocalSearchParams } from "expo-router";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { ministryTypes, MinistryType } from "@/user/domain/MinistryType";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import { organizationAreas, OrganizationArea } from "@/user/domain/OrganizationArea";
import { MaterialIconType } from "@/components/ui/foundation/Icon";

// Public Profile Header Component
const PublicProfileHeader = ({ 
  name,
  isVerified,
  image,
  createdAt,
  description,
  t,
}: { 
  name: string;
  isVerified: boolean;
  image: string;
  createdAt?: string;
  description?: string;
  t: any;
}) => {
  const hasImage = image && image !== "";
  
  return (
    <View className="bg-white px-4 pt-6 pb-4">
      {/* Avatar */}
      <View className="items-center mb-4">
        <UserPhoto
          className="h-32 w-32 rounded-full"
          source={{ uri: image || "" }}
        />
      </View>

      {/* Name and Verification Badge */}
      <View className="flex-row items-center justify-center mb-2">
        <Text 
          numberOfLines={2} 
          ellipsizeMode="middle" 
          className="font-bold text-2xl text-center"
        >
          {name || t("common.noName", "User")}
        </Text>
        {isVerified && (
          <Icon name="check-decagram" className="text-amber-400 ml-2" />
        )}
      </View>

      {/* Join Date */}
      {createdAt && (
        <View className="items-center mb-3">
          <Text className="text-neutral-500 text-sm">
            {t("user.profile.joined")} {dayjs(createdAt).fromNow()}
          </Text>
        </View>
      )}

      {/* Description */}
      {description && (
        <Text className="text-neutral-600 text-sm leading-5 text-center px-2">
          {description}
        </Text>
      )}
    </View>
  );
};

// Ministry Type Section Component
const MinistryTypeSection = ({
  type,
  t,
}: {
  type?: MinistryType;
  t: any;
}) => {
  if (!type || !ministryTypes[type]) return null;

  return (
    <View className="items-center mb-2">
      <Tag
        icon={ministryTypes[type].icon}
        color={ministryTypes[type].color}
        label={t(`ministry.types.${type}`)}
      />
    </View>
  );
};

// Skills/Areas Section Component (reused logic)
const PublicSkillsSection = ({
  showOrg,
  volunteer,
  org,
  skills,
  t,
}: {
  showOrg: boolean;
  volunteer: any;
  org: any;
  skills: any[];
  t: any;
}) => {
  const hasSkills = !showOrg && volunteer.interests && volunteer.interests.length > 0;
  const hasAreas = showOrg && org.areas && org.areas.length > 0;

  if (!hasSkills && !hasAreas) return null;

  return (
    <View className="bg-white px-4 py-4 mb-2">
      {/* Volunteer Skills */}
      {hasSkills && (
        <TagCloud
          compact
          allSelected
          options={volunteer.interests
            ?.map((skillId: number) => {
              const skill = skills.find((s) => s.id === skillId);
              return skill
                ? {
                    label: skill.skill_name,
                    value: skillId.toString(),
                    color: skill.color as keyof typeof colors,
                    icon: skill.icon as MaterialIconType,
                  }
                : null;
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)}
        />
      )}

      {/* Organization Areas */}
      {hasAreas && (
        <TagCloud
          compact
          allSelected
          options={(org.areas as OrganizationArea[])
            .map((areaKey) => {
              const areaData = organizationAreas[areaKey];
              return areaData
                ? {
                    label: t(`organization.areas.${areaKey}`, areaKey),
                    value: areaKey,
                    color: areaData.color,
                    icon: areaData.icon,
                  }
                : null;
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)}
        />
      )}
    </View>
  );
};

export default function Profile() {
  const { t } = useTranslation();
  const id = useLocalSearchParams().id as string;
  
  const volunteer = useUserProfile(id);
  const { profile: org, isLoading: orgLoading } = useOrganizationProfile(id);
  
  const { skills } = useVolunteerSkills();

  // Determine which profile to show
  const isVolunteer = !!volunteer.user_id; 
  const isOrg = !!org.user_id;
  const showOrg = isOrg && !isVolunteer;

  // Unified data
  const name = showOrg ? org.org_name : volunteer.name;
  const isVerified = showOrg ? org.is_verified : volunteer.is_verified;
  const images = (showOrg ? [org.photo_url || ""] : volunteer.images) as string[];
  const description = showOrg ? org.description : volunteer.description;
  const createdAt = showOrg ? org.created_at : volunteer.created_at;
  const type = volunteer.type as MinistryType;

  const isLoading = orgLoading && !isVolunteer;

  return (
    <Container showBack>
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <ScrollView 
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {/* Profile Header */}
          <PublicProfileHeader
            name={name}
            isVerified={isVerified}
            image={images[0]}
            createdAt={createdAt}
            description={description}
            t={t}
          />

          {/* Ministry Type Tag (for volunteers only) */}
          {!showOrg && <MinistryTypeSection type={type} t={t} />}

          {/* Skills/Areas Section */}
          <PublicSkillsSection
            showOrg={showOrg}
            volunteer={volunteer}
            org={org}
            skills={skills}
            t={t}
          />

          {/* Profile Options */}
          <View className="bg-white px-4 py-2">
            <ProfileOptions 
              options={getPublicProfileOptions(
                // @ts-ignore: Temporary cast to bypass disjoint union match issues
                showOrg ? { ...org, name: org.org_name, type: "organization" } : volunteer
              )} 
            />
          </View>
        </ScrollView>
      )}
    </Container>
  );
}

import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import { Icon, Text, UserPhoto } from "@/components";
import { ProfileVolunteer } from "@/user/domain/ProfileVolunteer";
import { ProfileOrganization } from "@/user/domain/ProfileOrganization";

interface ProfileHeaderProps {
  profile: ProfileVolunteer | ProfileOrganization;
  profileType: "volunteer" | "organization";
  t: ReturnType<typeof useTranslation>["t"];
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ profile, profileType, t }) => {
  const isVolunteer = profileType === "volunteer";
  const volunteerProfile = isVolunteer ? (profile as ProfileVolunteer) : null;
  const orgProfile = !isVolunteer ? (profile as ProfileOrganization) : null;

  const name = isVolunteer ? volunteerProfile?.full_name : orgProfile?.org_name;
  const photoUrl = isVolunteer ? volunteerProfile?.photo_url : orgProfile?.photo_url;
  const bio = isVolunteer ? volunteerProfile?.bio : orgProfile?.description;
  const isVerified = isVolunteer ? volunteerProfile?.is_verified : orgProfile?.is_verified;
  const location = isVolunteer
    ? volunteerProfile?.city && volunteerProfile?.state
      ? `${volunteerProfile.city}, ${volunteerProfile.state}`
      : volunteerProfile?.city || volunteerProfile?.state || null
    : orgProfile?.location_address
    ? orgProfile.location_address.split(",")[0]?.trim()
    : null;
  const createdAt = isVolunteer ? volunteerProfile?.created_at : orgProfile?.created_at;

  return (
    <>
      {/* Avatar */}
      <View className="items-center pt-6 pb-4">
        <UserPhoto className="h-32 w-32 rounded-full" source={{ uri: photoUrl || "" }} />
      </View>

      {/* Name and Verification Badge */}
      <View className="flex-row items-center justify-center mb-3 px-4">
        <Text numberOfLines={2} ellipsizeMode="middle" className="font-bold text-2xl text-center">
          {name || t("common.noName", "User")}
        </Text>
        {isVerified && <Icon name="check-decagram" className="text-amber-400 ml-2" />}
      </View>

      {/* Type Badge */}
      <View className="items-center mb-3">
        <View className="bg-neutral-100 px-3 py-1.5 rounded-full">
          <Text className="text-neutral-600 text-sm font-medium">
            {isVolunteer
              ? t("user.profile.type.volunteer", "Voluntário")
              : t("user.profile.type.organization", "Organização")}
          </Text>
        </View>
      </View>

      {/* Location */}
      {location && (
        <View className="items-center mb-2">
          <View className="flex-row items-center">
            <Icon name="map-marker" className="text-neutral-400 mr-1" size={16} />
            <Text className="text-neutral-500 text-sm">{location}</Text>
          </View>
        </View>
      )}

      {/* Join Date */}
      {createdAt && (
        <View className="items-center mb-3">
          <Text className="text-neutral-500 text-xs">
            {t("user.profile.joined")} {dayjs(createdAt).fromNow()}
          </Text>
        </View>
      )}

      {/* Bio/Description */}
      {bio && (
        <View className="px-4 pb-4">
          <Text numberOfLines={2} className="text-neutral-600 text-sm leading-5 text-center">
            {bio}
          </Text>
        </View>
      )}
    </>
  );
};

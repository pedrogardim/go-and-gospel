import React, { useState, useCallback } from "react";
import { View, ScrollView } from "react-native";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useRouter, useFocusEffect } from "expo-router";
import colors from "tailwindcss/colors";

import { Container, Icon, TagCloud, Text, Skeleton } from "@/components";
import { UserPhoto } from "@/components/ui/structure/UserPhoto";
import { getProfileOptions, ProfileActions } from "@/user/domain/profileOptions";
import { useLogout } from "@/auth/application/useLogout";
import { ProfileOptions } from "@/user/components/ProfileOptions";
import VerifyCodeSheet from "@/user/components/VerifyCodeSheet";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useModal } from "@/auth/context/modalContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { MaterialIconType } from "@/components/ui/foundation/Icon";
import { organizationAreas } from "@/user/domain/OrganizationArea";
import { ProfileSkeleton } from "@/user/components/ProfileSkeleton";

// Profile Stats Component
const ProfileStats = ({ variant, t }: { variant: string; t: any }) => {
  // TODO: Replace with actual data from hooks when available
  const stats =
    variant === "organization"
      ? [
          { label: t("user.profile.stats.activeOpportunities"), value: "0" },
          { label: t("user.profile.stats.totalApplicants"), value: "0" },
        ]
      : [
          { label: t("user.profile.stats.applicationsSent"), value: "0" },
          { label: t("user.profile.stats.opportunitiesJoined"), value: "0" },
        ];

  return (
    <View className="bg-white rounded-2xl p-4 mx-4 mb-4">
      <Text className="font-bold text-lg mb-3">{t("user.profile.sections.stats")}</Text>
      <View className="flex-row justify-around">
        {stats.map((stat, index) => (
          <View key={index} className="items-center flex-1">
            <Text className="text-2xl font-bold text-blue-600">{stat.value}</Text>
            <Text className="text-xs text-neutral-500 text-center mt-1">{stat.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// Profile Header Component
const ProfileHeader = ({ displayProfile, user, t }: { displayProfile: any; user: any; t: any }) => {
  const hasImage = displayProfile.image && displayProfile.image !== "";

  return (
    <View className="px-4 pt-6 pb-4">
      {/* Avatar and Join Date */}
      <View className="flex-row items-center mb-4">
        <UserPhoto
          className="h-20 w-20 rounded-full"
          source={{ uri: hasImage ? displayProfile.image : undefined }}
        />
        <View className="ml-4 flex-1">
          {displayProfile.createdAt && (
            <View>
              <Text className="text-neutral-500 text-sm font-semibold">
                {t("user.profile.joined")}
              </Text>
              <Text className="capitalize font-bold text-base">
                {dayjs(displayProfile.createdAt).fromNow()}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Name and Verification Badge */}
      <View className="flex-row items-center mb-2">
        <Text numberOfLines={2} ellipsizeMode="middle" className="font-bold text-2xl flex-1">
          {displayProfile.name || user?.email || t("common.noName", "User")}
        </Text>
        {displayProfile.isVerified && (
          <Icon name="check-decagram" className="text-amber-400 ml-2" />
        )}
      </View>

      {/* Description */}
      {displayProfile.description && (
        <Text className="text-neutral-600 text-sm leading-5">{displayProfile.description}</Text>
      )}
    </View>
  );
};

// Skills/Areas Section Component
const SkillsSection = ({
  isOrg,
  volunteerProfile,
  orgProfile,
  skills,
  t,
}: {
  isOrg: boolean;
  volunteerProfile: any;
  orgProfile: any;
  skills: any[];
  t: any;
}) => {
  const hasSkills = !isOrg && volunteerProfile.interests && volunteerProfile.interests.length > 0;
  const hasAreas = isOrg && orgProfile.areas && orgProfile.areas.length > 0;

  if (!hasSkills && !hasAreas) return null;

  return (
    <View className="bg-white px-4 py-4 mb-2">
      {/* Volunteer Skills */}
      {hasSkills && (
        <TagCloud
          compact
          allSelected
          options={volunteerProfile.interests
            .map((skillId: number) => {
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
            .filter((item: any): item is NonNullable<typeof item> => item !== null)}
        />
      )}

      {/* Organization Areas */}
      {hasAreas && (
        <TagCloud
          compact
          allSelected
          options={(orgProfile.areas as any[])
            .map((areaKey: string) => {
              const areaData = (organizationAreas as any)[areaKey];
              return areaData
                ? {
                    label: t(`organization.areas.${areaKey}`, areaKey) as string,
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

// Participations Section Component
const ParticipationsSection = ({ t }: { t: any }) => {
  // TODO: Replace with actual participations data when available
  const participations: any[] = [];

  return (
    <View className="bg-white px-4 py-4 mb-2">
      <Text className="font-bold text-base mb-3">{t("user.profile.sections.participations")}</Text>
      {participations.length === 0 ? (
        <View className="items-center py-8">
          <Icon name="clipboard-text-outline" className="text-neutral-300 mb-2 text-5xl" />
          <Text className="text-neutral-500 font-semibold text-center">
            {t("user.profile.empty.noParticipations")}
          </Text>
          <Text className="text-neutral-400 text-sm text-center mt-1">
            {t("user.profile.empty.noParticipationsSubtitle")}
          </Text>
        </View>
      ) : (
        <View>{/* TODO: Render participations list */}</View>
      )}
    </View>
  );
};

// Profile Skeleton Component
const ProfileSkeleton = () => {
  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      {/* Profile Header Skeleton */}
      <View className="px-4 pt-6 pb-4">
        <View className="flex-row items-center mb-4">
          {/* Avatar Skeleton */}
          <View className="h-20 w-20 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="ml-4 flex-1">
            {/* Join Date Skeleton */}
            <View className="h-3 w-24 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-32 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>

        {/* Name Skeleton */}
        <View className="flex-row items-center mb-2">
          <View className="h-7 w-48 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Description Skeleton */}
        <View className="space-y-2">
          <View className="h-4 w-full rounded overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-4 w-3/4 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>
      </View>

      {/* Stats Section Skeleton */}
      <View className="bg-white rounded-2xl p-4 mx-4 mb-4">
        <View className="h-5 w-32 rounded mb-3 overflow-hidden">
          <Skeleton />
        </View>
        <View className="flex-row justify-around">
          <View className="items-center flex-1">
            <View className="h-8 w-12 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-24 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          <View className="items-center flex-1">
            <View className="h-8 w-12 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-24 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
      </View>

      {/* Skills/Areas Section Skeleton */}
      <View className="bg-white px-4 py-4 mb-2">
        <View className="flex-row flex-wrap gap-2">
          <View className="h-8 w-20 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-8 w-24 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-8 w-28 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-8 w-22 rounded-full overflow-hidden">
            <Skeleton />
          </View>
        </View>
      </View>

      {/* Profile Options Skeleton */}
      <View className="bg-white px-4 py-2">
        <View className="space-y-3">
          {[1, 2, 3, 4].map((i: number) => (
            <View key={i} className="flex-row items-center py-2">
              <View className="h-6 w-6 rounded mr-3 overflow-hidden">
                <Skeleton />
              </View>
              <View className="h-4 flex-1 rounded overflow-hidden">
                <Skeleton />
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default function MyProfile() {
  const [verifyCodeOpen, setVerifyCodeOpen] = useState(false);
  const { t } = useTranslation();
  const router = useRouter();
  const logout = useLogout();
  const { openModal } = useModal();
  const { top } = useSafeAreaInsets();
  const { user } = useUserStore();

  const variant = useUserVariant();

  // Todos los hooks deben llamarse ANTES de cualquier early return
  const volunteerProfile = useUserProfile();
  const { profile: orgProfile, isLoading: orgLoading } = useOrganizationProfile();
  const { skills } = useVolunteerSkills();

  useFocusEffect(
    useCallback(() => {
      if (variant === "visitor") {
        openModal("auth-gate");
        router.replace("/(main)");
      }
    }, [variant, openModal, router])
  );

  if (variant === "visitor") {
    return null;
  }

  // Unified Profile Data
  const isOrg = variant === "organization";

  const displayProfile = isOrg
    ? {
        name: orgProfile.org_name || "",
        image: orgProfile.photo_url || "",
        createdAt: orgProfile.created_at,
        isVerified: orgProfile.is_verified || false,
        description: orgProfile.description || "",
      }
    : {
        name: volunteerProfile.name || "",
        image: (volunteerProfile.images as string[])?.[0] || "",
        createdAt: volunteerProfile.created_at,
        isVerified: volunteerProfile.is_verified || false,
        description: volunteerProfile.description || "",
      };

  const actions: Record<ProfileActions, VoidFunction> = {
    logout,
    openVerificationCode: () => setVerifyCodeOpen(true),
    openHelp: () => openModal("help"),
  };

  const isLoading = isOrg && orgLoading;

  return (
    <View className="flex-1 bg-neutral-100">
      {/* Header */}
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          userName={displayProfile.name || user?.email?.split("@")[0] || ""}
          notificationCount={0}
          title={t("screen.profile", "Profile")}
        />
      </View>

      {/* Content */}
      {isLoading ? (
        <ProfileSkeleton />
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {/* Profile Header */}
          <ProfileHeader displayProfile={displayProfile} user={user} t={t} />

          {/* Stats Section */}
          <ProfileStats variant={variant} t={t} />

          {/* Skills/Areas Section */}
          <SkillsSection
            isOrg={isOrg}
            volunteerProfile={volunteerProfile}
            orgProfile={orgProfile}
            skills={skills}
            t={t}
          />

          {/* Participations Section */}
          {/* <ParticipationsSection t={t} /> */}

          {/* Profile Options */}
          <View className="bg-white px-4 py-2">
            <ProfileOptions
              options={getProfileOptions(
                // @ts-ignore: Temporary cast
                isOrg
                  ? { ...orgProfile, name: orgProfile.org_name, type: "organization" }
                  : volunteerProfile
              )}
              actions={actions}
            />
          </View>
        </ScrollView>
      )}

      {/* Verification Code Sheet */}
      <VerifyCodeSheet open={verifyCodeOpen} onClose={() => setVerifyCodeOpen(false)} />
    </View>
  );
}

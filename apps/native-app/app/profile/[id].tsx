import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Container, Icon, Tag, Text, UserPhoto } from "@/components";
import { ProfileOptions } from "@/user/components/ProfileOptions";
import { getPublicProfileOptions } from "@/user/domain/profileOptions";
import { useLocalSearchParams } from "expo-router";
import { MaterialIconType } from "@/components/ui/foundation/Icon";
import { usePublicProfile } from "@/user/application/usePublicProfile";
import {
  ProfileHeader,
  ChipsRow,
  ImpactStats,
  OpportunitiesPreview,
  ReviewsPreview,
  PrimaryCTA,
  PublicProfileSkeleton,
} from "@/user/components/PublicProfile";

export default function Profile() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ id: string }>();
  // Handle both string and array cases from expo-router
  const id = Array.isArray(params.id) ? params.id[0] : params.id || "";
  const { bottom } = useSafeAreaInsets();

  // If no id provided, show not found
  if (!id) {
    return (
      <Container showBack scroll>
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-xl font-bold text-neutral-700 mb-2 text-center">
            {t("user.profile.notFound", "Profile Not Found")}
          </Text>
          <Text className="text-neutral-500 text-center">
            {t(
              "user.profile.notFoundDescription",
              "This profile doesn't exist or is no longer available."
            )}
          </Text>
        </View>
      </Container>
    );
  }

  const { data, isLoading, error } = usePublicProfile(id);

  // Check if profile exists
  const profileExists = !!data.profile;
  const showNotFound = !isLoading && !profileExists && !error;

  return (
    <Container showBack scroll>
      {isLoading ? (
        <PublicProfileSkeleton />
      ) : showNotFound || error ? (
        <>
          {/* Profile Header with Placeholder */}
          <View className="px-4 pt-6 pb-4">
            {/* Avatar Placeholder */}
            <View className="items-center mb-4">
              <UserPhoto className="h-32 w-32 rounded-full" source={{ uri: "" }} />
            </View>

            {/* Name */}
            <View className="flex-row items-center justify-center mb-2">
              <Text
                numberOfLines={2}
                ellipsizeMode="middle"
                className="font-bold text-2xl text-center"
              >
                {t("common.noName", "User")}
              </Text>
            </View>
          </View>

          {/* Ministry Type Tag (placeholder) */}
          <View className="items-center mb-2">
            <Tag
              icon={"plus" as MaterialIconType}
              color="neutral"
              label={t("ministry.types.ministry", "Ministério")}
            />
          </View>

          {/* Profile Options (Share only) */}
          <View className="bg-white px-4 py-2">
            <ProfileOptions options={getPublicProfileOptions({})} />
          </View>
        </>
      ) : data.profile && data.profileType ? (
        <>
          {/* Profile Header */}
          <ProfileHeader profile={data.profile} profileType={data.profileType} t={t} />

          {/* Skills/Areas Chips */}
          <ChipsRow skills={data.skills} areas={data.areas} t={t} />

          {/* Impact Stats */}
          {data.impactStats && data.impactStats.length > 0 && (
            <ImpactStats stats={data.impactStats} t={t} />
          )}

          {/* Organization Opportunities Preview */}
          {data.profileType === "organization" && data.opportunities && (
            <OpportunitiesPreview opportunities={data.opportunities} organizationId={id} t={t} />
          )}

          {/* Reviews Preview */}
          {data.reviews && data.reviews.length > 0 && (
            <ReviewsPreview
              reviews={data.reviews}
              averageRating={data.averageRating}
              totalReviews={data.totalReviews}
              t={t}
            />
          )}

          {/* Profile Options (Share) */}
          {/* <View className="bg-white mb-2">
            <View className="px-4 py-2">
              <ProfileOptions
                options={getPublicProfileOptions(
                  // @ts-ignore: Temporary cast to bypass disjoint union match issues
                  data.profileType === "organization"
                    ? {
                        ...data.profile,
                        name: (data.profile as any).org_name,
                        type: "organization",
                      }
                    : data.profile
                )}
              />
            </View>
          </View> */}

          <View style={{ paddingBottom: bottom }}>
            <PrimaryCTA
              targetUserId={id}
              profileType={data.profileType}
              firstOpportunityId={data.opportunities?.[0]?.id}
              t={t}
            />
          </View>
        </>
      ) : null}
    </Container>
  );
}

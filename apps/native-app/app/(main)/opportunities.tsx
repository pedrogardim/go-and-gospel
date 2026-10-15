import { Platform, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback } from "react";

import { IconButton, ButtonBar } from "@/components";
import { useListOpportunities } from "@/opportunity/application/useListOpportunities";
import { opportunityListTypes } from "@/opportunity/domain/OpportunityListType";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useModal } from "@/auth/context/modalContext";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import OpportunityList from "@/opportunity/components/OpportunityList";

import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Opportunities() {
  const { top, bottom } = useSafeAreaInsets();
  const { t } = useTranslation();
  const router = useRouter();
  const {
    query: { data: opportunities, isFetching, isLoading, refetch },
    setMode,
    mode,
  } = useListOpportunities();
  const { user } = useUserStore();
  const { profile: volunteerProfile } = useUserProfile();
  const { profile: orgProfile } = useOrganizationProfile();

  const variant = useUserVariant();
  const { openModal } = useModal();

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

  const listTypesIcons = {
    myOpportunities: "account",
    applied: "handshake",
  } as const;

  const displayName =
    variant === "organization"
      ? orgProfile.org_name || user?.email?.split("@")[0]
      : volunteerProfile.name || user?.email?.split("@")[0];

  return (
    <View className="flex-1 bg-neutral-200">
      {Platform.OS !== "web" && (
        <View className="bg-white" style={{ paddingTop: top }}>
          <HomeHeader
            userName={displayName}
            userAvatar={
              variant === "organization" ? orgProfile.photo_url : volunteerProfile.images?.[0]
            }
            orgName={orgProfile.org_name}
            notificationCount={0}
            title={t("screen.opportunities")}
          />
        </View>
      )}

      <View className="bg-white px-5 py-3 border-b border-neutral-200">
        <ButtonBar
          options={opportunityListTypes.map((type) => ({
            label: t(`opportunity.list.types.${type}`),
            value: type,
            icon: listTypesIcons[type],
            testID: `opportunities-tab-${type}`,
          }))}
          selected={mode}
          onPress={setMode}
        />
      </View>

      <View className="flex-1">
        <OpportunityList
          opportunities={opportunities || []}
          isLoading={isLoading || isFetching}
          mode={mode}
          onRefresh={refetch}
        />
      </View>

      {mode === "myOpportunities" && variant === "organization" && (
        <IconButton
          className="absolute right-4"
          style={{ bottom: bottom + 24 }}
          variant="primary"
          size="medium"
          icon="plus"
          onPress={() => router.push("/opportunity/creation")}
        />
      )}
    </View>
  );
}

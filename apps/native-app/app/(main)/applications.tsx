import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Input, ButtonBar } from "@/components";
import { ApplicationList } from "@/application/components/ApplicationList";
import { useTranslation } from "react-i18next";
import { useState, useCallback, useMemo } from "react";
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useModal } from "@/auth/context/modalContext";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";

type ApplicationTab = "pending" | "approved" | "history";

export default function Applications() {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const { profile: volunteerProfile } = useUserProfile();
  const { profile: orgProfile } = useOrganizationProfile();
  const params = useLocalSearchParams<{ opportunityId?: string; target?: string }>();
  const opportunityId = Array.isArray(params.opportunityId)
    ? params.opportunityId[0]
    : params.opportunityId;
  const targetUserId = Array.isArray(params.target) ? params.target[0] : params.target;
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState<ApplicationTab>("pending");
  const variant = useUserVariant();
  const { openModal } = useModal();

  const isVolunteer = variant === "volunteer";

  // Dynamic title and tabs based on user type
  const title = useMemo(
    () => (isVolunteer ? t("screen.applications") : t("screen.candidates")),
    [isVolunteer, t]
  );

  const tabOptions = useMemo(() => {
    if (isVolunteer) {
      return [
        {
          label: t("applications.tabs.pending"),
          value: "pending",
          icon: "clock-outline" as const,
          testID: "applications-tab-pending",
        },
        {
          label: t("applications.tabs.approved"),
          value: "approved",
          icon: "check-circle-outline" as const,
          testID: "applications-tab-approved",
        },
        {
          label: t("applications.tabs.history"),
          value: "history",
          icon: "history" as const,
          testID: "applications-tab-history",
        },
      ];
    } else {
      return [
        {
          label: t("applications.tabsOrg.pending"),
          value: "pending",
          icon: "clock-outline" as const,
          testID: "applications-tab-pending",
        },
        {
          label: t("applications.tabsOrg.approved"),
          value: "approved",
          icon: "check-circle-outline" as const,
          testID: "applications-tab-approved",
        },
        {
          label: t("applications.tabsOrg.history"),
          value: "history",
          icon: "history" as const,
          testID: "applications-tab-history",
        },
      ];
    }
  }, [isVolunteer, t]);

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

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Brand Header */}
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          userName={
            isVolunteer
              ? volunteerProfile.name || user?.email?.split("@")[0]
              : orgProfile.org_name || user?.email?.split("@")[0]
          }
          userAvatar={isVolunteer ? volunteerProfile.images?.[0] : orgProfile.photo_url}
          orgName={orgProfile.org_name}
          notificationCount={0}
          title={title}
        />
      </View>

      {/* Page Header with Search (only for volunteers) */}
      {isVolunteer && (
        <View className="bg-white px-5 py-2 z-10">
          <Input
            placeholder={t("action.search")}
            value={search}
            onChange={(val) => setSearch(val as string)}
            icon="magnify"
          />
        </View>
      )}

      {/* Tabs */}
      <View className="bg-white px-5 py-3 border-b border-neutral-200">
        <ButtonBar
          selected={selectedTab}
          options={tabOptions}
          onPress={(value) => setSelectedTab(value as ApplicationTab)}
        />
      </View>

      {/* Body */}
      <View className="flex-1">
        <ApplicationList
          search={search}
          tab={selectedTab}
          userFilter={isVolunteer ? "mine" : "others"}
          opportunityId={opportunityId}
          targetUserId={targetUserId}
        />
      </View>
    </View>
  );
}

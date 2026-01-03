import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Container, Text, Input } from "@/components";
import { ApplicationList } from "@/application/components/ApplicationList";
import { useTranslation } from "react-i18next";
import { useState, useCallback, useMemo } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useModal } from "@/auth/context/modalContext";
import { useListApplications } from "@/application/application/useListApplications";
import { ApplicationListItem } from "@/application/components/ApplicationListItem";
import { List } from "@/common/components";

export default function Conversations() {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const [search, setSearch] = useState("");
  const variant = useUserVariant();
  const { openModal } = useModal();
  const { data: applications, isFetching, refetch } = useListApplications();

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

  // Filter applications to only show those with messages (conversations)
  const conversations = useMemo(() => {
    const apps = applications || [];
    const withMessages = apps.filter(
      (app) => app.messages && app.messages.length > 0
    );

    // Apply search filter
    if (!search) return withMessages;

    const searchLower = search.toLowerCase();
    return withMessages.filter((app) => {
      const title = app.opportunity?.title?.toLowerCase() ?? "";
      const volunteer = app.profiles_volunteers?.full_name?.toLowerCase() ?? "";
      const org = app.profiles_organizations?.org_name?.toLowerCase() ?? "";
      const lastMessage = app.messages?.[0]?.text?.toLowerCase() ?? "";

      return (
        title.includes(searchLower) ||
        volunteer.includes(searchLower) ||
        org.includes(searchLower) ||
        lastMessage.includes(searchLower)
      );
    });
  }, [applications, search]);

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Brand Header */}
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          userName={user?.email?.split("@")[0]}
          notificationCount={0}
          title={t("screen.conversations")}
        />
      </View>

      {/* Page Header with Search */}
      <View className="bg-white px-5 py-2 z-10">
        <Input
          placeholder={t("action.search")}
          value={search}
          onChange={(val) => setSearch(val as string)}
          icon="magnify"
        />
      </View>

      {/* Body */}
      <View className="flex-1">
        <List
          refreshing={isFetching}
          data={conversations}
          onRefresh={refetch}
          renderItem={({ item, index }) => (
            <ApplicationListItem application={item} index={index} />
          )}
          type="applications"
          isLoading={isFetching}
          variant={variant}
        />
      </View>
    </View>
  );
}


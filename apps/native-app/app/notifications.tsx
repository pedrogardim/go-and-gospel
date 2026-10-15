import React from "react";
import { Platform, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IconButton, Text } from "@/components";
import { List } from "@/common/components";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import { useNotifications } from "@/notifications/application/useNotifications";
import { AppNotification, NotificationType } from "@/notifications/domain/Notification";
import { formatRelativeTime } from "@/common/utils/date";

const ICONS: Record<NotificationType, keyof typeof MaterialCommunityIcons.glyphMap> = {
  application_received: "account-plus-outline",
  application_approved: "check-circle-outline",
  application_denied: "close-circle-outline",
  application_canceled: "cancel",
};

export default function NotificationsScreen() {
  const { top } = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const variant = useUserVariant();
  const { profile: volunteerProfile } = useUserProfile();
  const { profile: orgProfile } = useOrganizationProfile();
  const { notifications, isLoading, refetch, markRead, markAllRead } = useNotifications();

  const displayName =
    variant === "organization"
      ? orgProfile.org_name || user?.email?.split("@")[0]
      : volunteerProfile.name || user?.email?.split("@")[0];

  const openNotification = (item: AppNotification) => {
    if (!item.read_at) markRead(item.id);
    if (item.application_id) {
      router.push(`/applications/${item.application_id}` as any);
    }
  };

  return (
    <View className="flex-1 bg-neutral-200">
      {Platform.OS !== "web" && (
        <View className="bg-white" style={{ paddingTop: top }}>
          <HomeHeader
            userName={displayName}
            title={t("screen.notifications")}
            notificationCount={0}
          />
        </View>
      )}

      <View className="bg-white px-5 py-3 border-b border-neutral-200 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <IconButton icon="chevron-left" onPress={router.back} size="medium" className="p-0 mr-2" />
          <Text className="font-bold text-lg">{t("screen.notifications")}</Text>
        </View>
        {notifications.some((item) => !item.read_at) && (
          <Pressable testID="notifications-mark-all" onPress={() => markAllRead()}>
            <Text className="text-primary text-sm font-semibold">
              {t("notifications.markAllRead")}
            </Text>
          </Pressable>
        )}
      </View>

      <List
        data={notifications}
        isLoading={isLoading}
        type="notifications"
        variant={variant}
        refreshing={false}
        onRefresh={refetch}
        keyExtractor={(item: AppNotification) => item.id}
        renderItem={({ item }: { item: AppNotification }) => {
          const title = item.opportunity?.title;
          return (
            <Pressable
              testID="notification-row"
              onPress={() => openNotification(item)}
              className={`px-5 py-4 border-b border-neutral-200 flex-row items-start ${
                item.read_at ? "bg-white" : "bg-blue-50"
              }`}
            >
              <View className="mr-3 mt-0.5">
                <MaterialCommunityIcons
                  name={ICONS[item.type] || "bell-outline"}
                  size={22}
                  color={item.read_at ? "#6B7280" : "#1E3A8A"}
                />
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-base text-neutral-900">
                  {t(`notifications.types.${item.type}.title`)}
                </Text>
                <Text className="text-neutral-600 text-sm mt-0.5">
                  {t(`notifications.types.${item.type}.body`, {
                    opportunity: title || t("notifications.anOpportunity"),
                  })}
                </Text>
                <Text className="text-neutral-400 text-xs mt-1">
                  {formatRelativeTime(item.created_at, i18n.language)}
                </Text>
              </View>
              {!item.read_at && <View className="w-2 h-2 rounded-full bg-primary mt-2 ml-2" />}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

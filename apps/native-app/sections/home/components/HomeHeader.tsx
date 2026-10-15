import React from "react";
import { View, TouchableOpacity, Image } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import CompactMetricsHeader from "./CompactMetricsHeader";
import { HomeMetrics } from "../domain/HomeMetrics";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useUnreadNotificationCount } from "@/notifications/application/useNotifications";

const APP_LOGO = require("@/assets/images/icon_32px.png");

interface HomeHeaderProps {
  userName?: string;
  userAvatar?: string;
  orgName?: string;
  isVerified?: boolean;
  hasNewMatches?: boolean;
  notificationCount?: number;
  title?: string;
  showMetrics?: boolean;
  // Organization-specific props
  metrics?: HomeMetrics;
  metricsLoading?: boolean;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({
  userName,
  userAvatar,
  orgName,
  isVerified = false,
  hasNewMatches = false,
  notificationCount = 0,
  title,
  showMetrics = false,
  metrics,
  metricsLoading = false,
}) => {
  const variant = useUserVariant();
  const router = useRouter();
  const { t } = useTranslation();
  const { data: unreadCount = 0 } = useUnreadNotificationCount();
  const badgeCount = notificationCount || unreadCount;

  const handleLogin = () => {
    router.push("/onboarding/auth/login");
  };

  const handleProfile = () => {
    router.push("/profile/edit");
  };

  const handleNotifications = () => {
    router.push("/notifications");
  };

  if (variant === "visitor") {
    return (
      <View className="bg-white px-5 py-4 flex-row items-center justify-between border-b border-neutral-100">
        {/* Logo and app name - aligned left */}
        <View className="flex-row items-center gap-2">
          <Image source={APP_LOGO} className="w-8 h-8" resizeMode="contain" />
          <Text className="text-xl font-bold text-primary">{title || "Go&Gospel"}</Text>
        </View>

        {/* Login button */}
        <TouchableOpacity
          onPress={handleLogin}
          className="bg-secondary px-4 py-2 rounded-lg"
          accessibilityLabel={t("home.header.login", "Login")}
          accessibilityRole="button"
        >
          <Text className="text-white font-semibold text-sm">
            {t("home.header.login", "Login")}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (variant === "volunteer") {
    return (
      <View className="bg-white px-5 py-4 border-b border-neutral-100">
        <View className="flex-row items-center justify-between">
          {/* Logo, app name and greeting */}
          <View className="flex-1">
            <View className="flex-row items-center gap-2 mb-0.5">
              <Image source={APP_LOGO} className="w-6 h-6" resizeMode="contain" />
              <Text className="text-lg font-bold text-primary">{title || "Go&Gospel"}</Text>
            </View>
            <Text
              className={`text-sm ${
                hasNewMatches ? "text-secondary font-semibold" : "text-neutral-600"
              }`}
            >
              {t("home.header.greeting", "Hello, {{name}}!", {
                name: userName || t("home.header.volunteer", "Volunteer"),
              })}
            </Text>
            {hasNewMatches && (
              <Text className="text-xs text-secondary">
                {t("home.header.newMatches", "New opportunities for you!")}
              </Text>
            )}
          </View>

          {/* Avatar and notifications */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={handleNotifications}
              testID="notifications-open"
              className="relative"
              accessibilityLabel={t("home.header.notifications", "Notifications")}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="bell-outline" size={24} color="#1E3A8A" />
              {badgeCount > 0 && (
                <View className="absolute -top-1 -right-1 bg-red-500 rounded-full px-1.5 py-0.5 min-w-[18px] items-center">
                  <Text className="text-white text-xs font-bold">
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleProfile}
              accessibilityLabel={t("home.header.profile", "Profile")}
              accessibilityRole="button"
            >
              {userAvatar ? (
                <Image
                  source={{ uri: userAvatar }}
                  className="w-10 h-10 rounded-full border-2 border-accent"
                />
              ) : (
                <View className="w-10 h-10 rounded-full bg-neutral-200 items-center justify-center">
                  <MaterialCommunityIcons name="account" size={24} color="#6B7280" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Organization variant
  return (
    <View className="bg-white">
      {/* Main Header Bar */}
      <View className="px-5 py-4 flex-row items-center justify-between border-b border-neutral-100">
        {/* Logo and app name - aligned left */}
        <View className="flex-row items-center gap-2">
          <Image source={APP_LOGO} className="w-6 h-6" resizeMode="contain" />
          <View>
            <Text className="text-lg font-bold text-primary">{title || "Go&Gospel"}</Text>
            {/* Org name with verified badge */}
            <View className="flex-row items-center">
              <Text className="text-xs font-semibold text-neutral-600 mr-1">
                {orgName || t("home.header.organization", "Organization")}
              </Text>
              {isVerified && (
                <MaterialCommunityIcons name="check-decagram" size={14} color="#F59E0B" />
              )}
            </View>
          </View>
        </View>

        {/* Avatar and notifications */}
        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            onPress={handleNotifications}
            testID="notifications-open"
            className="relative"
            accessibilityLabel={t("home.header.messages", "Messages")}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="email-outline" size={24} color="#1E3A8A" />
            {badgeCount > 0 && (
              <View className="absolute -top-1 -right-1 bg-red-500 rounded-full px-1.5 py-0.5 min-w-[18px] items-center">
                <Text className="text-white text-xs font-bold">
                  {badgeCount > 9 ? "9+" : badgeCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleProfile}
            accessibilityLabel={t("home.header.profile", "Profile")}
            accessibilityRole="button"
          >
            {userAvatar ? (
              <Image
                source={{ uri: userAvatar }}
                className="w-10 h-10 rounded-full border-2 border-primary"
              />
            ) : (
              <View className="w-10 h-10 rounded-full bg-neutral-200 items-center justify-center">
                <MaterialCommunityIcons name="domain" size={24} color="#6B7280" />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Compact Metrics - Only for organization and if explicitly requested */}
      {showMetrics && metrics && (
        <CompactMetricsHeader metrics={metrics} loading={metricsLoading} />
      )}
    </View>
  );
};

export default HomeHeader;

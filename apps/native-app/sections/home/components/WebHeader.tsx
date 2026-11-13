import React from "react";
import { View, TouchableOpacity, Image } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Text } from "@/components";
import { useRouter, useSegments } from "expo-router";
import { useTranslation } from "react-i18next";
import { useUserVariant } from "@/user/application/useUserVariant";
import { getNavigationOptions } from "@/navigation/domain/NavigationOptions";
import { useModal } from "@/auth/context/modalContext";
import { Href } from "expo-router";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import { useUnreadNotificationCount } from "@/notifications/application/useNotifications";

const APP_LOGO = require("@/assets/images/icon_32px.png");

const WebHeader: React.FC = () => {
  const variant = useUserVariant();
  const router = useRouter();
  const { t } = useTranslation();
  const segments = useSegments();
  const { openModal } = useModal();
  const navigationOptions = getNavigationOptions(variant);

  // Conditionally call hooks based on variant to avoid unnecessary queries and potential errors
  const { profile: volunteerProfile } = useUserProfile();
  const { profile: orgProfile } = useOrganizationProfile();

  // Get current route path to determine active navigation item
  const isMainRoute = segments.length > 0 && segments[0] === "(main)";
  const currentRouteName = isMainRoute && segments.length > 1 ? segments[1] : "index";

  // Safe profile data access - use empty defaults if hooks haven't loaded yet
  const isOrg = variant === "organization";
  const displayProfile = React.useMemo(() => {
    if (isOrg) {
      return {
        name: orgProfile?.org_name || "",
        image: orgProfile?.photo_url || "",
        isVerified: orgProfile?.is_verified || false,
      };
    } else {
      const images = volunteerProfile?.images;
      const firstImage = Array.isArray(images) && images.length > 0 ? images[0] : "";
      return {
        name: volunteerProfile?.name || "",
        image: firstImage,
        isVerified: volunteerProfile?.is_verified || false,
      };
    }
  }, [isOrg, orgProfile, volunteerProfile]);

  const handleProfile = () => {
    router.push("/profile/edit");
  };

  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  const handleNotifications = () => {
    router.push("/notifications");
  };

  const handleNavigation = async (route: string) => {
    // Visitors can browse the events wall and ministries directory without auth
    const publicVisitorRoutes = new Set(["/index", "/ministries"]);
    if (variant === "visitor" && !publicVisitorRoutes.has(route)) {
      openModal("auth-gate");
      return;
    }
    router.push(`/(main)${route}` as Href);
  };

  // Render navigation items
  const renderNavigationItems = () => {
    return (
      <View className="flex-row items-center gap-1">
        {navigationOptions.map((option) => {
          const routeName = option.url.replace("/", "");
          const isActive = currentRouteName === routeName;

          return (
            <TouchableOpacity
              key={option.key}
              onPress={() => handleNavigation(option.url)}
              className={`px-4 py-2 rounded-lg ${isActive ? "bg-primary/10" : ""}`}
              accessibilityLabel={t(option.title)}
              accessibilityRole="button"
            >
              <View className="flex-row items-center gap-2">
                <Ionicons
                  name={(isActive ? option.activeIcon : option.icon) as any}
                  size={20}
                  color={isActive ? "#1E3A8A" : "#6B7280"}
                />
                <Text
                  className={`text-sm font-medium ${
                    isActive ? "text-primary" : "text-neutral-600"
                  }`}
                >
                  {t(option.title)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  if (variant === "visitor") {
    return (
      <View className="bg-white px-5 py-3 flex-row items-center justify-between border-b border-neutral-100">
        <View className="flex-row items-center gap-2">
          <Text className="text-xl font-bold text-primary">Go&Gospel</Text>
        </View>

        {/* Public nav: Eventos + Ministerios (Applications/Profile open auth-gate) */}
        <View className="flex-1 justify-center items-center">{renderNavigationItems()}</View>

        <TouchableOpacity
          onPress={() => router.push("/onboarding/auth/login")}
          className="bg-secondary px-4 py-2 rounded-lg"
          testID="web-header-login"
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
      <View className="bg-white px-5 py-3 flex-row items-center justify-between border-b border-neutral-100">
        {/* Logo and app name - aligned left */}
        <View className="flex-row items-center gap-2">
          {/* <Image source={APP_LOGO} className="w-6 h-6" resizeMode="contain" /> */}
          <Text className="text-lg font-bold text-primary">Go&Gospel</Text>
        </View>

        {/* Navigation items - centered */}
        <View className="flex-1 justify-center items-center">{renderNavigationItems()}</View>

        {/* Avatar and notifications - aligned right */}
        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            onPress={handleNotifications}
            testID="notifications-open"
            className="relative"
            accessibilityLabel={t("home.header.notifications", "Notifications")}
            accessibilityRole="button"
          >
            <Ionicons name="notifications-outline" size={24} color="#1E3A8A" />
            {unreadCount > 0 && (
              <View className="absolute -top-1 -right-1 bg-red-500 rounded-full px-1.5 py-0.5 min-w-[18px] items-center">
                <Text className="text-white text-xs font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleProfile}
            accessibilityLabel={t("home.header.profile", "Profile")}
            accessibilityRole="button"
          >
            <View className="w-10 h-10 rounded-full bg-neutral-200 items-center justify-center">
              <Ionicons name="person-outline" size={24} color="#6B7280" />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Organization variant
  return (
    <View className="bg-white px-5 py-3 flex-row items-center justify-between border-b border-neutral-100">
      {/* Logo and app name - aligned left */}
      <View className="flex-row items-center gap-2">
        {/* <Image source={APP_LOGO} className="w-6 h-6" resizeMode="contain" /> */}
        <Text className="text-lg font-bold text-primary">Go&Gospel</Text>
      </View>

      {/* Navigation items - centered */}
      <View className="flex-1 justify-center items-center">{renderNavigationItems()}</View>

      {/* Avatar and notifications - aligned right */}
      <View className="flex-row items-center gap-3">
        <TouchableOpacity
          onPress={handleNotifications}
          testID="notifications-open"
          className="relative"
          accessibilityLabel={t("home.header.messages", "Messages")}
          accessibilityRole="button"
        >
          <Ionicons name="mail-outline" size={24} color="#1E3A8A" />
          {unreadCount > 0 && (
            <View className="absolute -top-1 -right-1 bg-red-500 rounded-full px-1.5 py-0.5 min-w-[18px] items-center">
              <Text className="text-white text-xs font-bold">
                {unreadCount > 9 ? "9+" : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleProfile}
          accessibilityLabel={t("home.header.profile", "Profile")}
          accessibilityRole="button"
        >
          {displayProfile.image && displayProfile.image.trim() !== "" ? (
            <Image
              source={{ uri: displayProfile.image }}
              className="w-10 h-10 rounded-full border-2 border-primary"
              onError={() => {
                // Silently handle image loading errors
                console.warn("Failed to load profile image:", displayProfile.image);
              }}
            />
          ) : (
            <View className="w-10 h-10 rounded-full bg-neutral-200 items-center justify-center">
              <Ionicons name="business-outline" size={24} color="#6B7280" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WebHeader;

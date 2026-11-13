import { TouchableOpacity, Platform } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { TabBarIcon } from "@/components/navigation/TabBarIcon";
import { useUserStore } from "@/user/store/useUserStore";
import { useModal } from "@/auth/context/modalContext";
import { getNavigationOptions } from "@/navigation/domain/NavigationOptions";
import { CustomTabBar } from "@/navigation/components/CustomTabBar";
import { UserType } from "@/user/domain/User";
import { Href } from "expo-router";
import { useUserVariant } from "@/user/application/useUserVariant";

export default function TabLayout() {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const router = useRouter();
  const { openModal } = useModal();
  const variant = useUserVariant();
  const navigationOptions = getNavigationOptions(variant);

  const handleNavigation = async (route: string) => {
    // Visitors can browse the events wall and ministries directory without auth
    const publicVisitorRoutes = new Set(["/index", "/ministries"]);
    if (variant === "visitor" && !publicVisitorRoutes.has(route)) {
      openModal("auth-gate");
      return;
    }
    router.push(`/(main)${route}` as Href);
  };

  // Map URL paths to route names (Expo Router file-based routing)
  const urlToRouteName = (url: string): string => {
    return url.replace("/", "");
  };

  // Get all route names that should be visible in tab bar
  const visibleRoutes = new Set(navigationOptions.map((opt) => urlToRouteName(opt.url)));

  // All possible routes in (main) directory - must match file names exactly
  const allRoutes = ["index", "applications", "opportunities", "ministries", "my-profile"];

  return (
    <Tabs
      tabBar={Platform.OS === "web" ? () => null : (props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      {allRoutes.map((routeName) => {
        const option = navigationOptions.find((opt) => urlToRouteName(opt.url) === routeName);
        const isVisible = visibleRoutes.has(routeName);

        return (
          <Tabs.Screen
            key={routeName}
            name={routeName}
            options={{
              title: option ? t(option.title) : "",
              tabBarButton: isVisible
                ? (props) => (
                    <TouchableOpacity
                      {...props}
                      onPress={() => handleNavigation(`/${routeName}`)}
                    />
                  )
                : () => null, // Hide tab if not in navigation options
              tabBarIcon:
                isVisible && option
                  ? ({ color, focused }) => (
                      <TabBarIcon
                        name={(focused ? option.activeIcon : option.icon) as any}
                        color={color}
                      />
                    )
                  : () => null,
            }}
          />
        );
      })}
    </Tabs>
  );
}

import { TouchableOpacity } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { TabBarIcon } from "@/components/navigation/TabBarIcon";
import { useUserStore } from "@/user/store/useUserStore";
import { useModal } from "@/auth/context/modalContext";
import { navigationOptions } from "@/navigation/domain/NavigationOptions";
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

  const handleNavigation = async (route: string) => {
    // Si es visitor y intenta navegar a una ruta que no sea index, mostrar modal y no navegar
    if (variant === "visitor" && route !== "/index") {
      openModal("auth-gate");
      return;
    }
    router.push(`/(main)${route}` as Href);
  };

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      {navigationOptions.map((option) => (
        <Tabs.Screen
          key={option.key}
          name={option.url.replace("/", "")}
          options={{
            title: t(option.title),
            tabBarButton: (props) => (
              <TouchableOpacity
                {...props}
                onPress={() => handleNavigation(option.url)}
              />
            ),
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon
                name={(focused ? option.activeIcon : option.icon) as any}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

import { TouchableOpacity } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { indigo, neutral } from "tailwindcss/colors";

import { TabBarIcon } from "@/components/navigation/TabBarIcon";
import { useUserStore } from "@/user/store/useUserStore";
import { useModal } from "@/auth/context/ModalContext";
import { navigationOptions } from "@/navigation/domain/NavigationOptions";

export default function TabLayout() {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const router = useRouter();
  const { openModal } = useModal();

  const handleNavigation = (route: (typeof navigationOptions)[number]["url"]) => {
    if (!user.id) return openModal("auth");
    router.push(`/(main)${route}`);
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // tabBarActiveTintColor: indigo[500],
        // tabBarStyle: { borderTopColor: neutral[300], borderTopWidth: 1 },
      }}
    >
      {navigationOptions.map((option) => (
        <Tabs.Screen
          key={option.key}
          name={option.url.replace("/", "")}
          options={{
            title: t(option.title),
            tabBarButton: (props) => (
              <TouchableOpacity {...props} onPress={() => handleNavigation(option.url)} />
            ),
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? option.activeIcon : option.icon} color={color} />
            ),
            tabBarLabelStyle: { marginBottom: 3 },
          }}
        />
      ))}
      <Tabs.Screen
        name="index"
        options={{
          href: null, // Remove completamente do Tab.Navigator
        }}
      />
    </Tabs>
  );
}

import { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import * as Location from "expo-location";
// import * as Notifications from "expo-notifications";
import { Button, Icon, Text } from "@/components";
import { MaterialIconType } from "@/components/ui";

interface PermissionsScreenProps {
  profileType: "volunteer" | "organization";
  onFinish: () => void;
  isLoading?: boolean;
}

export const PermissionsScreen = ({ profileType, onFinish, isLoading }: PermissionsScreenProps) => {
  const { t } = useTranslation();
  const [locationGranted, setLocationGranted] = useState(false);
  const [notificationsGranted, setNotificationsGranted] = useState(false);

  const requestAllPermissions = async () => {
    let locationStatus = "denied";
    let notificationStatus = "denied";

    // Request location permission
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      locationStatus = status;
      setLocationGranted(status === "granted");

      if (status !== "granted") {
        Alert.alert(
          t(`onboarding.${profileType}.permissions.location.denied.title`),
          t(`onboarding.${profileType}.permissions.location.denied.message`),
          [
            {
              text: t(`onboarding.${profileType}.permissions.location.denied.settings`),
              onPress: () => {
                // Open app settings - would need to implement platform specific code
              },
            },
            {
              text: t(`onboarding.${profileType}.permissions.location.denied.continue`),
              style: "cancel",
            },
          ]
        );
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
    }

    // Request notification permission
    // TODO: Uncomment when expo-notifications is configured
    // try {
    //   const { status } = await Notifications.requestPermissionsAsync();
    //   notificationStatus = status;
    //   setNotificationsGranted(status === "granted");
    //
    //   if (status !== "granted") {
    //     Alert.alert(
    //       t(`onboarding.${profileType}.permissions.notifications.denied.title`),
    //       t(`onboarding.${profileType}.permissions.notifications.denied.message`)
    //     );
    //   }
    // } catch (error) {
    //   console.error("Error requesting notification permission:", error);
    // }

    // Proceed to next screen regardless of permission status
    onFinish();
  };

  const permissions: Array<{
    id: string;
    icon: MaterialIconType;
    iconColor: string;
  }> = [
    {
      id: "location",
      icon: "map-marker" as MaterialIconType,
      iconColor: "text-primary",
    },
    {
      id: "notifications",
      icon: "bell" as MaterialIconType,
      iconColor: "text-primary",
    },
  ];

  return (
    <View className="flex-1">
      <Text className="font-bold text-3xl mb-2">
        {t(`onboarding.${profileType}.permissions.title`)}
      </Text>
      <Text className="text-neutral-600 text-base mb-6">
        {t(`onboarding.${profileType}.permissions.subtitle`)}
      </Text>

      {/* Permissions List (non-clickable, informative only) */}
      <View className="bg-white rounded-2xl p-6 mb-6 border border-neutral-200">
        {permissions.map((permission, index) => (
          <View
            key={permission.id}
            className={`flex-row items-start ${index < permissions.length - 1 ? "mb-5" : ""}`}
          >
            <View className="mr-4 mt-1">
              <Icon name={permission.icon} className={`text-2xl ${permission.iconColor}`} />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-lg mb-1">
                {t(`onboarding.${profileType}.permissions.${permission.id}.benefit`)}
              </Text>
              <Text className="text-neutral-600 text-base leading-5">
                {t(`onboarding.${profileType}.permissions.${permission.id}.description`)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View className="flex-1" />

      <Button
        label={t(`onboarding.${profileType}.permissions.finish`)}
        onPress={requestAllPermissions}
        disabled={isLoading}
        variant="primary"
        className="mb-2"
      />

      {/* Skip button with better visibility */}
      <TouchableOpacity onPress={onFinish} className="mt-6 py-3">
        <Text className="text-center text-base text-neutral-600">{t("action.skip")}</Text>
      </TouchableOpacity>
    </View>
  );
};

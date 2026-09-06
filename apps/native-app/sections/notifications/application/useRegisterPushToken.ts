import { useEffect } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: true,
    }),
  });
}

export const registerPushToken = async (
  saveToken: (userId: string, token: string, platform?: string) => Promise<void>,
  userId: string
) => {
  if (Platform.OS === "web") return;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }
  if (status !== "granted") return;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  const tokenResponse = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined
  );

  if (tokenResponse.data) {
    await saveToken(userId, tokenResponse.data, Platform.OS);
  }
};

export const useRegisterPushToken = () => {
  const { repo } = useApi();
  const { user } = useUserStore();

  useEffect(() => {
    if (!user?.id || !repo?.notification || Platform.OS === "web") return;
    registerPushToken(repo.notification.saveDeviceToken, user.id).catch((error) => {
      console.warn("[Push] Failed to register token", error);
    });
  }, [user?.id, repo?.notification]);
};

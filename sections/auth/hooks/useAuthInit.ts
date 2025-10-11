import { useEffect } from "react";
import { useRootNavigationState, useRouter } from "expo-router";

import { useAuthStore } from "@/auth/store/useAuthStore";
import { ApiConnection } from "@/common/interface/api";
import { useUserInit } from "@/user/application/useUserInit";

export const useAuthInit = ({ client, repo }: ApiConnection) => {
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const { session, setSession } = useAuthStore();
  useUserInit({
    profileVolunteerRepository: repo?.profileVolunteer,
    profileOrganizationRepository: repo?.profileOrganization,
  });

  const isRouterInitialized = navigationState?.key;

  useEffect(() => {
    if (!client) return;
    client.auth.getSession().then(({ data: { session } }) => setSession(session));
    client.auth.onAuthStateChange((_event, session) => setSession(session));
  }, [client]);

  useEffect(() => {
    if (!isRouterInitialized) return;
    // router.push(session?.access_token ? "/(main)" : "/onboarding/welcome");
    router.push("/(main)");
    // router.push("/mission/creation");
  }, [isRouterInitialized, session]);
};

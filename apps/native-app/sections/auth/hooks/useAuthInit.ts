import { useEffect, useRef } from "react";
import { useRootNavigationState, useRouter, useSegments } from "expo-router";

import { useAuthStore } from "@/auth/store/useAuthStore";
import { ApiConnection } from "@/common/interface/api";
import { useUserInit } from "@/user/application/useUserInit";

const isAuthScreen = (segments: string[]) =>
  segments[0] === "onboarding" && (segments[1] === "welcome" || segments[1] === "auth");

const isDefaultHome = (segments: string[]) =>
  segments.length === 0 || (segments[0] === "(main)" && (!segments[1] || segments[1] === "index"));

export const useAuthInit = ({ client, repo }: ApiConnection) => {
  const router = useRouter();
  const segments = useSegments();
  const navigationState = useRootNavigationState();
  const { session, isReady, setSession } = useAuthStore();
  const hasCompletedInitialRoute = useRef(false);

  useUserInit({
    profileVolunteerRepository: repo?.profileVolunteer,
    profileOrganizationRepository: repo?.profileOrganization,
  });

  const isRouterInitialized = navigationState?.key;

  useEffect(() => {
    if (!client) return;
    client.auth.getSession().then(({ data: { session } }) => setSession(session));
    client.auth.onAuthStateChange((_event, session) => setSession(session));
  }, [client, setSession]);

  useEffect(() => {
    if (!isRouterInitialized || !isReady) return;

    if (session?.access_token) {
      hasCompletedInitialRoute.current = true;
      if (isAuthScreen(segments)) {
        router.replace("/(main)");
      }
      return;
    }

    if (hasCompletedInitialRoute.current) return;
    hasCompletedInitialRoute.current = true;

    if (isDefaultHome(segments)) {
      router.replace("/onboarding/welcome");
    }
  }, [isReady, isRouterInitialized, router, segments, session]);
};

import { useEffect } from "react";
import { useRootNavigationState, useRouter } from "expo-router";
import { SupabaseClient } from "@supabase/supabase-js";

import { useAuthStore } from "@/auth/store/useAuthStore";

export const useAuthInit = (supabase?: SupabaseClient) => {
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const { session, setSession } = useAuthStore();

  const isRouterInitialized = navigationState?.key;

  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => setSession(session));
    supabase.auth.onAuthStateChange((_event, session) => setSession(session));
  }, [supabase]);

  useEffect(() => {
    if (!isRouterInitialized) return;
    // router.push(session?.access_token ? "/(main)" : "/onboarding/welcome");
    router.push("/(main)");
    // router.push("/mission/creation");
  }, [isRouterInitialized, session]);
};

import { useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useSegments } from "expo-router";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useAuthStore } from "@/auth/store/useAuthStore";

const FIRST_VISIT_KEY = "@auth_first_visit";
const INTENDED_ROUTE_KEY = "@auth_intended_route";

export type AuthGateScenario = "first-visit" | "protected-route";

interface UseAuthGateReturn {
  shouldShowModal: boolean;
  scenario: AuthGateScenario | null;
  intendedRoute: string | null;
  saveIntendedRoute: (route: string) => Promise<void>;
  clearIntendedRoute: () => Promise<void>;
  markFirstVisitShown: () => Promise<void>;
  checkAndShowModal: (scenario: AuthGateScenario) => Promise<boolean>;
}

export const useAuthGate = (): UseAuthGateReturn => {
  const [shouldShowModal, setShouldShowModal] = useState(false);
  const [scenario, setScenario] = useState<AuthGateScenario | null>(null);
  const [intendedRoute, setIntendedRoute] = useState<string | null>(null);
  const [isFirstVisit, setIsFirstVisit] = useState<boolean | null>(null);
  const variant = useUserVariant();
  const { session } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();

  // Check if it's the first visit
  const checkFirstVisit = useCallback(async () => {
    try {
      const hasVisited = await AsyncStorage.getItem(FIRST_VISIT_KEY);
      setIsFirstVisit(hasVisited === null);
    } catch (error) {
      console.error("Error checking first visit:", error);
      setIsFirstVisit(false);
    }
  }, []);

  // Load intended route from storage
  const loadIntendedRoute = useCallback(async () => {
    try {
      const route = await AsyncStorage.getItem(INTENDED_ROUTE_KEY);
      setIntendedRoute(route);
    } catch (error) {
      console.error("Error loading intended route:", error);
    }
  }, []);

  useEffect(() => {
    checkFirstVisit();
    loadIntendedRoute();
  }, [checkFirstVisit, loadIntendedRoute]);

  // Check first visit scenario on mount (only if not authenticated)
  useEffect(() => {
    if (variant === "visitor" && isFirstVisit === true && session === null) {
      setShouldShowModal(true);
      setScenario("first-visit");
    }
  }, [variant, isFirstVisit, session]);

  const saveIntendedRoute = useCallback(async (route: string) => {
    try {
      await AsyncStorage.setItem(INTENDED_ROUTE_KEY, route);
      setIntendedRoute(route);
    } catch (error) {
      console.error("Error saving intended route:", error);
    }
  }, []);

  const clearIntendedRoute = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(INTENDED_ROUTE_KEY);
      setIntendedRoute(null);
    } catch (error) {
      console.error("Error clearing intended route:", error);
    }
  }, []);

  const markFirstVisitShown = useCallback(async () => {
    try {
      await AsyncStorage.setItem(FIRST_VISIT_KEY, "true");
      setIsFirstVisit(false);
    } catch (error) {
      console.error("Error marking first visit:", error);
    }
  }, []);

  const checkAndShowModal = useCallback(
    async (scenarioType: AuthGateScenario): Promise<boolean> => {
      if (variant === "visitor" && session === null) {
        // Save current route as intended route
        const currentRoute = segments.length > 0 ? `/${segments.join("/")}` : "/(main)";
        await saveIntendedRoute(currentRoute);
        setScenario(scenarioType);
        setShouldShowModal(true);
        return true; // Modal will be shown
      }
      return false; // No modal needed
    },
    [variant, session, segments, saveIntendedRoute]
  );

  return {
    shouldShowModal,
    scenario,
    intendedRoute,
    saveIntendedRoute,
    clearIntendedRoute,
    markFirstVisitShown,
    checkAndShowModal,
  };
};


import AsyncStorage from "@react-native-async-storage/async-storage";
import { Href } from "expo-router";

const INTENDED_ROUTE_KEY = "@auth_intended_route";

export const saveIntendedRoute = async (route: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(INTENDED_ROUTE_KEY, route);
  } catch (error) {
    console.error("Error saving intended route:", error);
  }
};

export const getIntendedRoute = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(INTENDED_ROUTE_KEY);
  } catch (error) {
    console.error("Error getting intended route:", error);
    return null;
  }
};

export const clearIntendedRoute = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(INTENDED_ROUTE_KEY);
  } catch (error) {
    console.error("Error clearing intended route:", error);
  }
};

export const navigateToIntendedRoute = async (
  router: { push: (href: Href) => void },
  defaultRoute: Href = "/(main)"
): Promise<void> => {
  const intendedRoute = await getIntendedRoute();
  if (intendedRoute) {
    await clearIntendedRoute();
    router.push(intendedRoute as Href);
  } else {
    router.push(defaultRoute);
  }
};

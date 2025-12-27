import { useUserStore } from "@/user/store/useUserStore";
import { UserType } from "@/user/domain/User";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "react-query";
import { useState, useEffect } from "react";

const DEV_USER_TYPE_KEY = "@dev:user_type";
const DEV_IS_OWNER_KEY = "@dev:is_owner";

export type DevUserType = UserType | "visitor";

/**
 * Hook for mocking user types in development.
 * Allows switching between volunteer, organization, and visitor (unauthenticated) modes.
 */
export const useDevUserMock = () => {
  const { user, setUser } = useUserStore();
  const queryClient = useQueryClient();
  const [mockIsOwner, setMockIsOwner] = useState<boolean | null>(null);

  // Load mockIsOwner from storage on mount
  useEffect(() => {
    loadMockIsOwner();
  }, []);

  const loadMockIsOwner = async () => {
    try {
      const value = await AsyncStorage.getItem(DEV_IS_OWNER_KEY);
      setMockIsOwner(value === "true" ? true : value === "false" ? false : null);
    } catch (error) {
      console.error("Error loading mockIsOwner:", error);
    }
  };

  /**
   * Switch to a different user type for testing
   */
  const switchUserType = async (type: DevUserType) => {
    try {
      await AsyncStorage.setItem(DEV_USER_TYPE_KEY, type);

      if (type === "visitor") {
        // Clear user to simulate unauthenticated state
        setUser({
          id: undefined,
          email: undefined,
          user_type: undefined,
        });
      } else {
        // Set mock user with the selected type
        setUser({
          id: user.id || "00000000-0000-0000-0000-000000000000",
          email: user.email || "dev@example.com",
          user_type: type as UserType,
        });
      }

      // Invalidate all queries to force refetch with new user type
      // This ensures UI updates immediately when switching user types
      queryClient.invalidateQueries();

      console.log(`[DevUserMock] Switched to user type: ${type}`);
    } catch (error) {
      console.error("Error switching user type:", error);
    }
  };

  /**
   * Get the current mocked user type from storage
   */
  const getCurrentMockType = async (): Promise<DevUserType | null> => {
    try {
      const type = await AsyncStorage.getItem(DEV_USER_TYPE_KEY);
      return type as DevUserType | null;
    } catch (error) {
      console.error("Error getting mock type:", error);
      return null;
    }
  };

  /**
   * Toggle the "is owner" mock for testing opportunity views
   */
  const toggleMockIsOwner = async (value: boolean | null) => {
    try {
      if (value === null) {
        await AsyncStorage.removeItem(DEV_IS_OWNER_KEY);
        setMockIsOwner(null);
      } else {
        await AsyncStorage.setItem(DEV_IS_OWNER_KEY, value.toString());
        setMockIsOwner(value);
      }

      // Invalidate queries to refresh UI
      queryClient.invalidateQueries();

      console.log(`[DevUserMock] Mock isOwner: ${value === null ? "disabled" : value}`);
    } catch (error) {
      console.error("Error toggling mockIsOwner:", error);
    }
  };

  /**
   * Get the mocked isOwner value, or return the actual value if not mocking
   */
  const getIsOwner = (actualIsOwner: boolean): boolean => {
    if (mockIsOwner !== null) {
      return mockIsOwner;
    }
    return actualIsOwner;
  };

  /**
   * Clear the mock and restore normal behavior
   */
  const clearMock = async () => {
    try {
      await AsyncStorage.removeItem(DEV_USER_TYPE_KEY);
      await AsyncStorage.removeItem(DEV_IS_OWNER_KEY);
      setMockIsOwner(null);
    } catch (error) {
      console.error("Error clearing mock:", error);
    }
  };

  return {
    switchUserType,
    getCurrentMockType,
    toggleMockIsOwner,
    getIsOwner,
    clearMock,
    currentUserType: user.user_type,
    mockIsOwner,
  };
};

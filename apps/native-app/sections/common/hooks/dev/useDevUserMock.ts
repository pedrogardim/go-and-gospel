import { useUserStore } from "@/user/store/useUserStore";
import { UserType } from "@/user/domain/User";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "react-query";
import { useState, useEffect } from "react";
import { useApi } from "@/common/context/ApiContext";
import { login, logout } from "@/auth/interface/authApi";

const DEV_USER_TYPE_KEY = "@dev:user_type";
const DEV_IS_OWNER_KEY = "@dev:is_owner";

// Test user credentials from seed data
const TEST_USERS = {
  [UserType.Volunteer]: {
    email: "volunteer1@example.com",
    password: "password123",
  },
  [UserType.Organization]: {
    email: "org1@example.com",
    password: "password123",
  },
} as const;

export type DevUserType = UserType | "visitor";

/**
 * Hook for switching between user types in development.
 * Performs real Supabase authentication to ensure RLS policies and API auth work correctly.
 */
export const useDevUserMock = () => {
  const { user, setUser } = useUserStore();
  const queryClient = useQueryClient();
  const { client } = useApi();
  const [mockIsOwner, setMockIsOwner] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
   * Switch to a different user type for testing.
   * Performs real Supabase authentication to create proper sessions.
   */
  const switchUserType = async (type: DevUserType): Promise<void> => {
    if (!client) {
      console.error("[DevUserMock] Supabase client not available");
      setError("Supabase client not initialized");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Save selected user type to storage
      await AsyncStorage.setItem(DEV_USER_TYPE_KEY, type);

      if (type === "visitor") {
        // Sign out current session
        await logout(client)();
        // Explicitly clear user state since useUserInit doesn't handle null sessions
        setUser({
          id: undefined,
          email: undefined,
          user_type: undefined,
        });
        console.log("[DevUserMock] Signed out (visitor mode)");
      } else {
        // Sign out current session first (if any) to avoid conflicts
        const { data: currentSession } = await client.auth.getSession();
        if (currentSession.session) {
          await logout(client)();
        }

        // Perform real login with test credentials
        const credentials = TEST_USERS[type as UserType];
        if (!credentials) {
          throw new Error(`No test credentials found for user type: ${type}`);
        }

        await login(client)({
          email: credentials.email,
          password: credentials.password,
        });

        // Verify session was created
        const { data: sessionData } = await client.auth.getSession();
        if (!sessionData.session) {
          throw new Error("Failed to create session after login");
        }

        console.log(`[DevUserMock] Logged in as ${credentials.email} (${type})`);
      }

      // Invalidate all queries to force refetch with new user type
      // The useAuthInit and useUserInit hooks will handle setting user state from the session
      queryClient.invalidateQueries();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to switch user type";
      console.error("[DevUserMock] Error switching user type:", err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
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
    isLoading,
    error,
  };
};

import { dataProvider as supabaseDataProvider } from "@refinedev/supabase";
import { supabaseClient } from "../utils/supabaseClient";
import { AuthProvider, DataProvider } from "@refinedev/core";

// Helper function to check if user is super admin
// Note: is_super_admin is stored in public.users, not auth.users
async function checkSuperAdmin(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseClient
      .from("users") // public.users - Supabase client queries public schema by default
      .select("is_super_admin")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("[Auth] Error checking super admin:", error);
      return false;
    }

    return data?.is_super_admin === true;
  } catch (error) {
    console.error("[Auth] Exception checking super admin:", error);
    return false;
  }
}

// Resources that use user_id as primary key instead of id
const USER_ID_RESOURCES = ["profiles_volunteers", "profiles_organizations"];

const baseDataProvider = supabaseDataProvider(supabaseClient);

// Custom data provider that handles resources with user_id as primary key
export const dataProvider: DataProvider = {
  ...baseDataProvider,
  getOne: async ({ resource, id, meta }) => {
    if (USER_ID_RESOURCES.includes(resource)) {
      // Use user_id instead of id for these resources
      const { data, error } = await supabaseClient
        .from(resource)
        .select(meta?.select || "*")
        .eq("user_id", id)
        .single();

      if (error) {
        return {
          data: null,
          error,
        };
      }

      return {
        data: data || null,
      };
    }

    return baseDataProvider.getOne({ resource, id, meta });
  },
  getMany: async ({ resource, ids, meta }) => {
    if (USER_ID_RESOURCES.includes(resource)) {
      // Use user_id instead of id for these resources
      const { data, error } = await supabaseClient
        .from(resource)
        .select(meta?.select || "*")
        .in("user_id", ids);

      if (error) {
        return {
          data: [],
          error,
        };
      }

      return {
        data: data || [],
      };
    }

    return baseDataProvider.getMany({ resource, ids, meta });
  },
  update: async ({ resource, id, variables, meta }) => {
    if (USER_ID_RESOURCES.includes(resource)) {
      // Use user_id instead of id for these resources
      const { data, error } = await supabaseClient
        .from(resource)
        .update(variables)
        .eq("user_id", id)
        .select(meta?.select || "*")
        .single();

      if (error) {
        return {
          data: null,
          error,
        };
      }

      return {
        data: data || null,
      };
    }

    return baseDataProvider.update({ resource, id, variables, meta });
  },
  deleteOne: async ({ resource, id, meta }) => {
    if (USER_ID_RESOURCES.includes(resource)) {
      // Use user_id instead of id for these resources
      const { data, error } = await supabaseClient
        .from(resource)
        .delete()
        .eq("user_id", id)
        .select(meta?.select || "*")
        .single();

      if (error) {
        return {
          data: null,
          error,
        };
      }

      return {
        data: data || null,
      };
    }

    return baseDataProvider.deleteOne({ resource, id, meta });
  },
};

export const liveProvider = {
  subscribe: () => {
    return {
      unsubscribe: () => {},
    };
  },
  unsubscribe: () => {},
};

export const authProvider: AuthProvider = {
  login: async ({ email, password }) => {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: error.message,
          name: "LoginError",
        },
      };
    }

    if (data?.user && data?.session) {
      return {
        success: true,
        redirectTo: "/",
      };
    }

    return {
      success: false,
      error: {
        message: "Login failed",
        name: "LoginError",
      },
    };
  },
  logout: async () => {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,
      redirectTo: "/login",
    };
  },
  check: async () => {
    const { data } = await supabaseClient.auth.getSession();
    const { session } = data;

    if (!session) {
      console.log("[Auth] No session found, redirecting to login");
      return {
        authenticated: false,
        redirectTo: "/login",
        logout: true,
      };
    }

    console.log("[Auth] Session found, checking super admin status for user:", session.user.id);

    // Check if user is a super admin
    const isSuperAdmin = await checkSuperAdmin(session.user.id);

    if (!isSuperAdmin) {
      console.log("[Auth] User is not a super admin, signing out and redirecting");
      // Sign out the user to clear the session
      await supabaseClient.auth.signOut();
      return {
        authenticated: false,
        redirectTo: "/login",
        logout: true,
        error: {
          message: "Acesso negado. Privilégios de super administrador necessários.",
          name: "AccessDenied",
        },
      };
    }

    console.log("[Auth] User is a super admin, access granted");
    return {
      authenticated: true,
    };
  },
  getIdentity: async () => {
    const { data } = await supabaseClient.auth.getUser();

    if (data?.user) {
      return {
        id: data.user.id,
        name: data.user.email,
        avatar: data.user.user_metadata?.avatar_url,
      };
    }

    return null;
  },
  onError: async (error) => {
    console.error(error);
    return { error };
  },
};

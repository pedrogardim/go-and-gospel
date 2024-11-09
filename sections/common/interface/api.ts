import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { MissionRepository } from "@/mission/interface/missionRepository";
import { UserProfileRepository } from "@/user/interface/userProfileRepository";
import { ConnectionRepository } from "@/connections/interface/connectionRepository";
import { FeedbackRepository } from "@/feedback/interface/feedbackRepository";

export enum SupabaseError {
  Duplicated = "23505",
}

export type ApiConnection = {
  client: SupabaseClient;
  repo: {
    userProfile: UserProfileRepository;
    mission: MissionRepository;
    connection: ConnectionRepository;
    feedback: FeedbackRepository;
  };
};

export const initializeApiConnection: () => ApiConnection = () => {
  const client = createClient(
    process.env.EXPO_PUBLIC_SB_API_REST_URL as string,
    process.env.EXPO_PUBLIC_SB_API_KEY as string,
    {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    }
  );

  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      client.auth.startAutoRefresh();
    } else {
      client.auth.stopAutoRefresh();
    }
  });

  const repo = {
    userProfile: new UserProfileRepository(client),
    connection: new ConnectionRepository(client),
    mission: new MissionRepository(client),
    feedback: new FeedbackRepository(client),
  };

  return { client, repo };
};

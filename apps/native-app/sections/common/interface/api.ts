import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { OpportunityRepository } from "@/opportunity/interface/opportunityRepository";
import { ProfileVolunteerRepository } from "@/user/interface/profileVolunteerRepository";
import { ProfileOrganizationRepository } from "@/user/interface/profileOrganizationRepository";
import { ApplicationRepository } from "@/application/interface/applicationRepository";
import { VerificationCodeRepository } from "@/user/interface/verificationCodeRepository";
import { VolunteerSkillRepository } from "@/user/interface/volunteerSkillRepository";
import { OrganizationAreaRepository } from "@/user/interface/organizationAreaRepository";
import { InterestSuggestionRepository } from "@/user/interface/interestSuggestionRepository";
import { NotificationRepository } from "@/notifications/interface/notificationRepository";
import { ReviewRepository } from "@/reviews/interface/reviewRepository";

export enum SupabaseError {
  Duplicated = "23505",
}

export type ApiConnection = {
  client: SupabaseClient;
  repo: {
    profileVolunteer: ProfileVolunteerRepository;
    profileOrganization: ProfileOrganizationRepository;
    opportunity: OpportunityRepository;
    application: ApplicationRepository;
    verificationCode: VerificationCodeRepository;
    volunteerSkill: VolunteerSkillRepository;
    organizationArea: OrganizationAreaRepository;
    interestSuggestion: InterestSuggestionRepository;
    notification: NotificationRepository;
    review: ReviewRepository;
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
    profileVolunteer: new ProfileVolunteerRepository(client),
    profileOrganization: new ProfileOrganizationRepository(client),
    application: new ApplicationRepository(client),
    opportunity: new OpportunityRepository(client),
    verificationCode: new VerificationCodeRepository(client),
    volunteerSkill: new VolunteerSkillRepository(client),
    organizationArea: new OrganizationAreaRepository(client),
    interestSuggestion: new InterestSuggestionRepository(client),
    notification: new NotificationRepository(client),
    review: new ReviewRepository(client),
  };

  return { client, repo };
};

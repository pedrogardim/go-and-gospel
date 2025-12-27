import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";

import {
  VolunteerOnboardingFields,
  volunteerOnboardingSchema,
} from "@/profiling/domain/VolunteerOnboarding";
import { useAuthStore } from "@/auth/store/useAuthStore";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";
import { ProfileVolunteer } from "@/user/domain/ProfileVolunteer";
import { UserType } from "@/user/domain/User";
import { navigateToIntendedRoute } from "@/auth/utils/intendedRoute";


interface UseVolunteerOnboardingParams {
  onSuccess?: () => void;
}

export const useVolunteerOnboarding = ({ onSuccess }: UseVolunteerOnboardingParams = {}) => {
  const router = useRouter();
  const { session } = useAuthStore();
  const { user, setUser } = useUserStore();
  const queryClient = useQueryClient();
  const { repo, client } = useApi();

  const form = useForm<VolunteerOnboardingFields>({
    resolver: zodResolver(volunteerOnboardingSchema),
    mode: "onChange",
    defaultValues: {
      skills: [],
    },
  });

  const createVolunteerProfile = async (data: VolunteerOnboardingFields) => {
    if (!session?.user?.id) throw new Error("No authenticated user");

    console.log("Creating volunteer profile with data:", data);
    console.log("Session user ID:", session.user.id);

    // First, create or update the user record with user_type
    const { data: userData, error: userError } = await client.from("users").upsert(
      {
        id: session.user.id,
        user_type: "volunteer",
      },
      {
        onConflict: "id",
      }
    );

    console.log("User upsert result:", { userData, userError });

    if (userError) {
      console.error("Error creating user record:", userError);
      throw userError;
    }

    // Get the user's name from OAuth metadata
    const fullName =
      session.user.user_metadata?.full_name ||
      session.user.user_metadata?.name ||
      session.user.email?.split("@")[0] ||
      "Volunteer";

    // Create volunteer profile
    const profileData: Omit<ProfileVolunteer, "created_at" | "updated_at"> = {
      user_id: session.user.id,
      full_name: fullName,
      city: data.location?.city,
      state: data.location?.state,
      is_verified: false,
      photo_url: session.user.user_metadata?.avatar_url,
    };

    console.log("Profile data to insert:", profileData);

    const profile = await repo.profileVolunteer.create(profileData);

    // Save skills to volunteer_skills_mapping table
    if (data.skills.length > 0) {
      const skillMappings = data.skills.map((skillId) => ({
        user_id: session.user.id,
        skill_id: parseInt(skillId),
      }));

      console.log("Skill mappings to insert:", skillMappings);

      const { error: mappingError } = await client
        .from("volunteer_skills_mapping")
        .insert(skillMappings);

      if (mappingError) {
        console.error("Error creating skill mappings:", mappingError);
        // Don't throw - profile was created successfully
      }
    }

    return profile;
  };

  const { mutate: submitOnboarding, isLoading } = useMutation(createVolunteerProfile, {
    onSuccess: (data) => {
      queryClient.invalidateQueries(["profile", session?.user.id]);
      setUser({
        ...user,
        user_type: UserType.Volunteer,
      });

      if (onSuccess) {
        onSuccess();
      } else {
        // Navigate to intended route or default to main
        navigateToIntendedRoute(router, "/(main)");
      }
    },
    onError: (error) => {
      console.error("Error creating volunteer profile:", error);
    },
  });

  const onSubmit = () => {
    const values = form.getValues();
    submitOnboarding(values);
  };

  return { form, onSubmit, isLoading };
};

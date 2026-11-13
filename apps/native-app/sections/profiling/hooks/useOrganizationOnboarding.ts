import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";

import {
  OrganizationOnboardingFields,
  organizationOnboardingSchema,
} from "@/profiling/domain/OrganizationOnboarding";
import { useAuthStore } from "@/auth/store/useAuthStore";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";
import { ProfileOrganization } from "@/user/domain/ProfileOrganization";
import { UserType } from "@/user/domain/User";
import { navigateToIntendedRoute } from "@/auth/utils/intendedRoute";

interface UseOrganizationOnboardingParams {
  onSuccess?: () => void;
}

export const useOrganizationOnboarding = ({ onSuccess }: UseOrganizationOnboardingParams = {}) => {
  const router = useRouter();
  const { session } = useAuthStore();
  const { user, setUser } = useUserStore();
  const queryClient = useQueryClient();
  const { repo, client } = useApi();

  const form = useForm<OrganizationOnboardingFields>({
    resolver: zodResolver(organizationOnboardingSchema),
    mode: "onChange",
    defaultValues: {
      organizationName: "",
      organizationType: [],
    },
  });

  const createOrganizationProfile = async (data: OrganizationOnboardingFields) => {
    if (!session?.user?.id) throw new Error("No authenticated user");

    console.log("Creating organization profile with data:", data);
    console.log("Session user ID:", session.user.id);

    // First, create or update the user record with user_type
    const { data: userData, error: userError } = await client.from("users").upsert(
      {
        id: session.user.id,
        user_type: "organization",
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

    // Create organization profile (persist address + geography when available)
    const profileData: Record<string, unknown> = {
      user_id: session.user.id,
      org_name: data.organizationName,
      location_address: data.location?.locationName,
      is_verified: false,
    };

    if (
      data.location?.latitude !== undefined &&
      data.location?.longitude !== undefined &&
      !Number.isNaN(data.location.latitude) &&
      !Number.isNaN(data.location.longitude)
    ) {
      profileData.location_geography = `POINT(${data.location.longitude} ${data.location.latitude})`;
    }

    console.log("Profile data to insert:", profileData);

    // Use direct client insert so location_geography (WKT) is accepted
    const { data: insertedProfile, error: profileError } = await client
      .from("profiles_organizations")
      .insert(profileData)
      .select("*")
      .single();

    if (profileError) {
      console.error("Error creating organization profile:", profileError);
      throw profileError;
    }

    const profile = insertedProfile as ProfileOrganization;

    // Save organization type to organization_areas_mapping table
    if (data.organizationType.length > 0) {
      const areaMappings = data.organizationType.map((areaId) => ({
        user_id: session.user.id,
        area_id: parseInt(areaId),
      }));

      console.log("Area mappings to insert:", areaMappings);

      const { error: mappingError } = await client
        .from("organization_areas_mapping")
        .insert(areaMappings);

      if (mappingError) {
        console.error("Error creating area mappings:", mappingError);
        // Don't throw - profile was created successfully
      }
    }

    return profile;
  };

  const { mutate: submitOnboarding, isLoading } = useMutation(createOrganizationProfile, {
    onSuccess: (data) => {
      queryClient.invalidateQueries(["profile", session?.user.id]);
      setUser({
        ...user,
        user_type: UserType.Organization,
      });

      if (onSuccess) {
        onSuccess();
      } else {
        // Navigate to intended route or default to main
        navigateToIntendedRoute(router, "/(main)");
      }
    },
    onError: (error) => {
      console.error("Error creating organization profile:", error);
    },
  });

  const onSubmit = () => {
    const values = form.getValues();
    submitOnboarding(values);
  };

  return { form, onSubmit, isLoading };
};

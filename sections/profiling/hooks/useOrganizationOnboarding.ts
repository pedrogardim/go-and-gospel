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

    // First, create or update the user record with user_type
    await client.from("users").upsert({
      id: session.user.id,
      user_type: "organization",
    });

    // Create organization profile
    const profileData: Omit<ProfileOrganization, "created_at" | "updated_at"> = {
      user_id: session.user.id,
      org_name: data.organizationName,
      location_address: data.location?.locationName,
      lat: data.location?.latitude,
      long: data.location?.longitude,
      is_verified: false,
    };

    const profile = await repo.profileOrganization.create(profileData);

    // Save organization type to organization_areas_mapping table
    if (data.organizationType.length > 0) {
      const areaMappings = data.organizationType.map((areaId) => ({
        user_id: session.user.id,
        area_id: parseInt(areaId),
      }));

      await client.from("organization_areas_mapping").insert(areaMappings);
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
        // Redirect directly to create opportunity screen
        router.replace("/opportunity/creation");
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

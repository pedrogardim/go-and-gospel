import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import { OrganizationEditFields, organizationEditSchema } from "@/profiling/domain/OrganizationEditForm";
import { LocationValue } from "@/maps/components/LocationAutocomplete";

export const useEditOrganizationProfile = ({ onSuccess: onSuccessCallback }: { onSuccess: VoidFunction }) => {
  const { user } = useUserStore();
  const queryClient = useQueryClient();
  const { profile } = useOrganizationProfile();
  const { repo, client } = useApi();

  // Create a schema that makes location required only if profile has no existing location
  const hasExistingLocation = profile.lat !== undefined && profile.long !== undefined;
  const editSchema = hasExistingLocation
    ? organizationEditSchema // Location optional if already exists
    : organizationEditSchema.extend({
        location: z.object({
          locationName: z.string(),
          city: z.string().optional(),
          state: z.string().optional(),
          country: z.string().optional(),
          latitude: z.number(),
          longitude: z.number(),
        }),
      }); // Location required if doesn't exist

  const form = useForm<OrganizationEditFields>({
    resolver: zodResolver(editSchema),
    mode: "onBlur",
    defaultValues: {
      org_name: profile.org_name || "",
      description: profile.description || "",
      website: profile.website || "",
      cnpj: profile.cnpj || "",
      photo_url: profile.photo_url || "",
      location: undefined,
      organizationType: [],
    },
  });

  const onSuccess = () => {
    queryClient.invalidateQueries(["organization-profile", user.id]);
    onSuccessCallback();
    form.reset();
  };

  const updateOrganizationProfile = async (data: OrganizationEditFields) => {
    if (!user?.id || !repo?.profileOrganization || !client) {
      throw new Error("User not authenticated or repository not available");
    }

    // Map location data if provided, otherwise preserve existing location
    // Always include location_address to ensure it's persisted (either new value or existing)
    const location_address = data.location?.locationName || profile.location_address || null;
    
    console.log("Location update:", {
      hasNewLocation: !!data.location,
      newLocationName: data.location?.locationName,
      existingLocationAddress: profile.location_address,
      finalLocationAddress: location_address,
    });
    
    // Prepare profile update data
    const profileUpdateData: Partial<{
      org_name: string;
      description?: string;
      website?: string;
      cnpj?: string;
      photo_url?: string;
      location_address?: string;
      location_geography?: string; // WKT format: POINT(longitude latitude)
    }> = {
      org_name: data.org_name,
      description: data.description || null,
      website: data.website || null,
      cnpj: data.cnpj || null,
      photo_url: data.photo_url || null,
      location_address, // Always include to preserve or update location name
    };

    // Update location_geography if location coordinates are provided
    if (data.location?.latitude !== undefined && data.location?.longitude !== undefined) {
      // Use WKT format: POINT(longitude latitude) for PostGIS
      profileUpdateData.location_geography = `POINT(${data.location.longitude} ${data.location.latitude})`;
    } else if (profile.lat !== undefined && profile.long !== undefined) {
      // If location exists in profile but not in form data, preserve existing location_geography
      profileUpdateData.location_geography = `POINT(${profile.long} ${profile.lat})`;
    } else if (!profile.lat && !profile.long && !data.location) {
      // If no existing location and no new location provided, require location
      throw new Error("Location is required. Please select a location on the map.");
    }

    // Update organization profile using direct client update to handle location_geography
    const { error: updateError } = await client
      .from("profiles_organizations")
      .update(profileUpdateData)
      .eq("user_id", user.id);

    if (updateError) {
      throw updateError;
    }

    // Handle organization areas mapping update
    if (data.organizationType !== undefined) {
      // Delete existing mappings
      const { error: deleteError } = await client
        .from("organization_areas_mapping")
        .delete()
        .eq("user_id", user.id);

      if (deleteError) {
        console.error("Error deleting area mappings:", deleteError);
        // Don't throw - profile was updated successfully
      }

      // Insert new mappings if any
      if (data.organizationType.length > 0) {
        const areaMappings = data.organizationType.map((areaId) => ({
          user_id: user.id,
          area_id: parseInt(areaId),
        }));

        const { error: insertError } = await client
          .from("organization_areas_mapping")
          .insert(areaMappings);

        if (insertError) {
          console.error("Error inserting area mappings:", insertError);
          // Don't throw - profile was updated successfully
        }
      }
    }
  };

  const { mutate: updateProfile, isLoading } = useMutation(updateOrganizationProfile, {
    onSuccess,
    onError: (error) => {
      console.error("Error updating organization profile:", error);
    },
  });

  const onSubmit = form.handleSubmit(
    (data) => {
      console.log("Form submitted with data:", data);
      updateProfile(data);
    },
    (errors) => {
      // Handle validation errors
      console.error("Form validation errors:", errors);
    }
  );

  // Initialize form with current profile data
  useEffect(() => {
    if (!profile || !profile.user_id || !client) return;

    // Map location data if available
    const location: LocationValue | undefined =
      profile.location_address && profile.lat !== undefined && profile.long !== undefined
        ? {
            locationName: profile.location_address,
            latitude: profile.lat,
            longitude: profile.long,
          }
        : undefined;

    // Fetch current organization area mapping
    const fetchCurrentAreaMapping = async () => {
      const { data: mappings, error } = await client
        .from("organization_areas_mapping")
        .select("area_id")
        .eq("user_id", profile.user_id);

      const organizationType: string[] =
        mappings && !error ? mappings.map((m) => m.area_id.toString()) : [];

      form.reset({
        org_name: profile.org_name || "",
        description: profile.description || "",
        website: profile.website || "",
        cnpj: profile.cnpj || "",
        photo_url: profile.photo_url || "",
        location,
        organizationType,
      });
    };

    fetchCurrentAreaMapping();
  }, [profile, form, client]);

  return { form, onSubmit, isLoading };
};


import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "react-query";
import * as z from "zod";

import { useUserStore } from "@/user/store/useUserStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProfilingFields, profilingSchema } from "@/profiling/domain/ProfilingForm";
import { useApi } from "@/common/context/ApiContext";
import { useUserProfile } from "@/user/application/useUserProfile";
import { UserProfile } from "@/user/domain/User";
import { MinistryType } from "@/user/domain/MinistryType";

export const useEditProfile = ({ onSuccess: onSuccessCallback }: { onSuccess: VoidFunction }) => {
  const { user } = useUserStore();
  const queryClient = useQueryClient();
  const profile = useUserProfile();
  const { repo, client } = useApi();

  const { name, description, images, interests, type } = profile as UserProfile;

  // Create a schema where picture is optional for edit mode (user might already have one)
  // Accepts: empty string, valid URLs (http/https), or base64 strings (>= 64 chars)
  const editProfilingSchema = profilingSchema.omit({ picture: true }).extend({
    picture: z
      .string()
      .refine(
        (val) => {
          if (!val || val === "") return true; // Empty is allowed
          // Check if it's a valid URL (http/https)
          if (val.startsWith("http://") || val.startsWith("https://")) return true;
          // Check if it's a base64 string (data:image or long base64)
          if (val.startsWith("data:image") || val.length >= 64) return true;
          return false;
        },
        "Image must be a valid URL or base64 string"
      ),
  });

  const form = useForm<ProfilingFields>({
    resolver: zodResolver(editProfilingSchema),
    mode: "onBlur",
    defaultValues: {
      name: name || "",
      bio: description || "",
      picture: images?.[0] || "",
      interests: interests || [],
      ministryType: [type || "ministry"] as [MinistryType],
    },
  });

  const onSuccess = () => {
    queryClient.invalidateQueries(["profile", user.id]);
    onSuccessCallback();
    form.reset();
  };

  const updateVolunteerProfile = async (data: {
    name: string;
    bio: string;
    picture: string;
    ministryType: string[];
    interests: number[];
  }) => {
    if (!user?.id || !repo?.profileVolunteer || !client) {
      throw new Error("User not authenticated or repository not available");
    }

    // Update volunteer profile
    // Only update photo_url if a new picture is provided (length >= 64 indicates valid URL/base64)
    const updateData: {
      full_name: string;
      bio: string;
      photo_url?: string;
    } = {
      full_name: data.name,
      bio: data.bio,
    };

    // Only update photo if a new valid picture is provided
    // Accept URLs (http/https), data:image URLs, or base64 strings (>= 64 chars)
    if (
      data.picture &&
      data.picture.length > 0 &&
      (data.picture.startsWith("http://") ||
        data.picture.startsWith("https://") ||
        data.picture.startsWith("data:image") ||
        data.picture.length >= 64)
    ) {
      updateData.photo_url = data.picture;
    }

    await repo.profileVolunteer.updateByUserId(user.id, updateData);

    // Update skills mapping
    // Delete existing mappings
    const { error: deleteError } = await client
      .from("volunteer_skills_mapping")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      console.error("Error deleting skill mappings:", deleteError);
    }

    // Insert new mappings
    if (data.interests.length > 0) {
      const skillMappings = data.interests.map((skillId) => ({
        user_id: user.id,
        skill_id: skillId,
      }));

      const { error: insertError } = await client
        .from("volunteer_skills_mapping")
        .insert(skillMappings);

      if (insertError) {
        console.error("Error inserting skill mappings:", insertError);
      }
    }
  };

  const { mutate: updateProfile, isLoading } = useMutation(updateVolunteerProfile, {
    onSuccess,
    onError: (error) => {
      console.error("Error updating volunteer profile:", error);
    },
  });

  const onSubmit = form.handleSubmit((data) => {
    // ministryType is required by schema but not stored for volunteers
    // Use existing type or default to "ministry"
    updateProfile({
      name: data.name,
      bio: data.bio,
      picture: data.picture,
      ministryType: data.ministryType || [type || "ministry"],
      interests: data.interests,
    });
  });

  useEffect(() => {
    if (!profile || !profile.user_id) return;
    // Reset form with current profile data
    form.reset({
      name: name || "",
      bio: description || "",
      picture: images?.[0] || "", // Can be empty for edit mode
      interests: interests || [],
      ministryType: [type || "ministry"] as [MinistryType], // Required by schema but not displayed/stored
    });
  }, [profile, form, name, description, images, interests, type]);

  return { form, onSubmit, isLoading };
};

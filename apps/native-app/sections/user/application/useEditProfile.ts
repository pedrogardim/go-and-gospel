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
  const { profile } = useUserProfile();
  const { repo, client } = useApi();

  const { name, description, images, interests, type } = profile as UserProfile;

  // Create a schema for edit mode with relaxed requirements
  // - Picture is optional (user might already have one)
  // - Bio is optional (user might not want to change it)
  // - Interests can be any number (user might want to remove some)
  // TagCloud returns strings, so we accept strings and convert to numbers
  const editProfilingSchema = profilingSchema
    .omit({ picture: true, bio: true, interests: true })
    .extend({
      picture: z.string().optional().or(z.literal("")),
      bio: z.string().optional(), // Make bio optional for edit mode
      interests: z.array(z.union([z.string(), z.number()])).optional(), // Accept strings from TagCloud
    });

  // Type for form input (before transform)
  type EditProfilingFieldsInput = z.input<typeof editProfilingSchema>;
  // Type for form output (after transform - but we'll handle conversion manually)
  type EditProfilingFields = z.infer<typeof editProfilingSchema>;

  const form = useForm<EditProfilingFieldsInput>({
    resolver: zodResolver(editProfilingSchema),
    mode: "onBlur",
    defaultValues: {
      name: name || "",
      bio: description || "",
      picture: images?.[0] || "",
      interests: interests?.map((id) => id.toString()) || [], // Convert to strings for TagCloud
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
    // Always delete existing mappings first (even if empty array, to clear all)
    const { error: deleteError } = await client
      .from("volunteer_skills_mapping")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      console.error("Error deleting skill mappings:", deleteError);
      throw deleteError; // Throw error so mutation fails
    }

    // Insert new mappings (only if interests are provided and not empty)
    if (data.interests && data.interests.length > 0) {
      // Filter out any invalid IDs (0 or NaN)
      const validInterests = data.interests.filter((id) => id > 0 && !isNaN(id));

      if (validInterests.length > 0) {
        const skillMappings = validInterests.map((skillId) => ({
          user_id: user.id,
          skill_id: skillId,
        }));

        console.log("Inserting skill mappings:", skillMappings);

        const { error: insertError } = await client
          .from("volunteer_skills_mapping")
          .insert(skillMappings);

        if (insertError) {
          console.error("Error inserting skill mappings:", insertError);
          throw insertError; // Throw error so mutation fails
        }
      }
    } else {
      console.log("No interests to save, all mappings cleared");
    }
  };

  const { mutate: updateProfile, isLoading } = useMutation(updateVolunteerProfile, {
    onSuccess,
    onError: (error) => {
      console.error("Error updating volunteer profile:", error);
    },
  });

  const onSubmit = form.handleSubmit(
    (data) => {
      // ministryType is required by schema but not stored for volunteers
      // Use existing type or default to "ministry"
      console.log("Form submitted with data:", data);
      // Convert interests from strings (TagCloud) to numbers
      const interestsArray: number[] = data.interests
        ? data.interests
            .map((interest: string | number) => {
              if (typeof interest === "string") {
                const num = parseInt(interest, 10);
                return isNaN(num) ? 0 : num;
              }
              return interest;
            })
            .filter((id: number) => id > 0) // Filter out invalid IDs
        : [];

      console.log("Interests array to save:", interestsArray);

      updateProfile({
        name: data.name,
        bio: data.bio || description || "", // Use existing bio if not provided
        picture: data.picture || "",
        ministryType: data.ministryType || [type || "ministry"],
        interests: interestsArray,
      });
    },
    (errors) => {
      // Handle validation errors
      console.error("Form validation errors:", errors);
    }
  );

  useEffect(() => {
    if (!profile || !profile.user_id) return;
    // Reset form with current profile data
    // Convert interests to strings for TagCloud (it expects strings)
    const interestsAsStrings: string[] = interests?.map((id: number) => id.toString()) || [];
    form.reset({
      name: name || "",
      bio: description || "",
      picture: images?.[0] || "", // Can be empty for edit mode
      interests: interestsAsStrings,
      ministryType: [type || "ministry"] as [MinistryType], // Required by schema but not displayed/stored
    });
  }, [profile, form, name, description, images, interests, type]);

  // Function to save only the photo field (called automatically after image upload)
  const savePhotoOnly = async (photoUrl: string) => {
    if (!user?.id || !repo?.profileVolunteer) {
      return;
    }

    try {
      await repo.profileVolunteer.updateByUserId(user.id, {
        photo_url: photoUrl,
      });
      // Invalidate queries to refresh profile data
      queryClient.invalidateQueries(["profile", user.id]);
    } catch (error) {
      console.error("Error saving photo:", error);
      throw error;
    }
  };

  return { form, onSubmit, isLoading, savePhotoOnly };
};

import { useQuery } from "react-query";
import { useUserStore } from "@/user/store/useUserStore";
import { UserProfile } from "../domain/User";
import { useApi } from "@/common/context/ApiContext";
import { ProfileVolunteer } from "../domain/ProfileVolunteer";

// Map ProfileVolunteer to UserProfile format
const mapToUserProfile = async (
  profile: ProfileVolunteer | null,
  userId?: string,
  client?: any
): Promise<UserProfile> => {
  if (!profile) {
    return {
      id: 0,
      user_id: userId || "",
      name: "",
      description: "",
      is_verified: false,
      type: "ministry",
      images: [],
      interests: [],
      created_at: "",
      updated_at: "",
    };
  }

  // Fetch skills mapping
  let interests: number[] = [];
  if (client && userId) {
    const { data: mappings } = await client
      .from("volunteer_skills_mapping")
      .select("skill_id")
      .eq("user_id", userId);
    interests = mappings?.map((m: { skill_id: number }) => m.skill_id) || [];
  }

  return {
    id: 0, // ProfileVolunteer doesn't have id, using 0 as placeholder
    user_id: profile.user_id,
    name: profile.full_name || "",
    description: profile.bio || "",
    is_verified: profile.is_verified,
    type: "ministry", // Default type
    images: profile.photo_url ? [profile.photo_url] : [],
    interests,
    created_at: profile.created_at || "",
    updated_at: profile.updated_at || "",
  };
};

const emptyProfile: UserProfile = {
  id: 0,
  user_id: "",
  name: "",
  description: "",
  is_verified: false,
  type: "ministry",
  images: [],
  interests: [],
  created_at: "",
  updated_at: "",
};

export const useUserProfile = (userId?: string) => {
  const { repo, client } = useApi();
  const { user } = useUserStore();
  const id = userId || user.id;

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["profile", id],
    queryFn: async () => {
      if (!id || !repo?.profileVolunteer) return null;
      const volunteerProfile = await repo.profileVolunteer.getByUserId(id);
      return mapToUserProfile(volunteerProfile, id, client);
    },
    enabled: !!id && !!repo?.profileVolunteer,
  });

  return {
    profile: profile || emptyProfile,
    isLoading,
    error,
  };
};

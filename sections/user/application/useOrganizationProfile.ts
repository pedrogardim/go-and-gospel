import { useQuery } from "react-query";
import { useUserStore } from "@/user/store/useUserStore";
import { ProfileOrganization } from "../domain/ProfileOrganization";
import { useApi } from "@/common/context/ApiContext";

const emptyProfile: ProfileOrganization = {
  user_id: "",
  org_name: "",
  is_verified: false,
};

export const useOrganizationProfile = (userId?: string) => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const id = userId || user.id;

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["organization-profile", id],
    queryFn: async () => {
      if (!id) return null;
      return repo?.profileOrganization.getByUserId(id);
    },
    enabled: !!id && !!repo?.profileOrganization,
  });

  return {
    profile: profile || emptyProfile,
    isLoading,
    error,
  };
};

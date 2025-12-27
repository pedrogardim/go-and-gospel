import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";

export const useApplicationDetails = (applicationId: string) => {
  const { repo } = useApi();

  return useQuery({
    queryKey: ["application", applicationId],
    queryFn: () =>
      repo?.application.getById(
        applicationId,
        `*, profiles_volunteers:profiles_volunteers!user_id(photo_url, full_name), profiles_organizations:profiles_organizations!user_id(photo_url, org_name), opportunity:opportunities(*, profiles_organizations(photo_url, org_name))`
      ),
    enabled: !!applicationId && !!repo,
  });
};

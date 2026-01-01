import { useEffect } from "react";
import { useQuery, useQueryClient } from "react-query";

import { haversineDistance } from "@/maps/utils/distance";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";

export const useOpportunityDetails = (
  id: string,
  location?: { latitude: number; longitude: number }
) => {
  const { user } = useUserStore();
  const queryClient = useQueryClient();
  const { client, repo } = useApi();

  const { data: opportunity, isLoading } = useQuery({
    queryKey: ["opportunity", id],
    queryFn: () =>
      repo?.opportunity.getById(
        id,
        "*, profiles_organizations!org_user_id(user_id, org_name, photo_url)"
      ),
    enabled: !!client,
  });

  // Get user's application status for this opportunity
  const { data: userApplication } = useQuery({
    queryKey: ["userApplication", id, user?.id],
    queryFn: () => repo?.application.getUserApplicationForOpportunity(user?.id as string, id),
    enabled: !!client && !!user?.id && !!id,
  });

  // Get all applications for this opportunity (only for organization owners)
  const isOwner = opportunity?.org_user_id === user?.id;
  const { data: applications = [] } = useQuery({
    queryKey: ["opportunityApplications", id],
    queryFn: () => repo?.application.getByOpportunityId(id),
    enabled: !!client && !!id && isOwner,
  });

  const getOpportunityDistance = async () => {
    if (!location || !opportunity?.lat || !opportunity?.long) return;
    const distance = haversineDistance(
      location?.latitude,
      location?.longitude,
      opportunity.lat,
      opportunity.long
    );
    opportunity.distance = Math.floor(distance);
    queryClient.setQueryData(["opportunity", id], opportunity);
  };

  useEffect(() => {
    getOpportunityDistance();
  }, [opportunity]);

  return { opportunity, isLoading, userApplication, applications, isOwner };
};

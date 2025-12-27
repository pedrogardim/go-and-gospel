import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";

export const useOpportunityApplicationsCount = (opportunityIds: string[]) => {
  const { repo } = useApi();

  return useQuery({
    queryKey: ["applicationsCount", opportunityIds],
    queryFn: () => repo?.application.getCountsByOpportunityIds(opportunityIds) || {},
    enabled: opportunityIds.length > 0,
    staleTime: 30000, // 30 seconds
  });
};

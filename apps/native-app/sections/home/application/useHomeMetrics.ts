import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { HomeMetrics } from "../domain/HomeMetrics";

const emptyMetrics: HomeMetrics = {
  activeOpportunities: 0,
  pendingApplications: 0,
  volunteersToday: 0,
  impactHoursMonth: 0,
};

export const useHomeMetrics = (userId?: string) => {
  const { repo } = useApi();

  const { data, isLoading, error } = useQuery({
    queryKey: ["org-home-metrics", userId],
    queryFn: () => repo.application.getOrgHomeMetrics(userId!),
    enabled: !!userId && !!repo?.application,
  });

  return {
    metrics: data || emptyMetrics,
    loading: isLoading,
    error: error ? "Failed to fetch metrics" : null,
  };
};

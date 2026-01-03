import { useQuery } from "react-query";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";
import { Application } from "../domain/Application";

/**
 * Hook to batch fetch user applications for multiple opportunities
 * Returns a map of opportunityId -> Application | null
 */
export const useUserApplicationsMap = (opportunityIds: string[]): {
  data: Record<string, Application | null> | undefined;
  isLoading: boolean;
  error: Error | null;
} => {
  const { repo } = useApi();
  const { user } = useUserStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ["userApplicationsMap", user?.id, opportunityIds.sort().join(",")],
    queryFn: async () => {
      if (!repo || !user?.id || opportunityIds.length === 0) {
        return {};
      }
      return repo.application.getUserApplicationsForOpportunities(user.id, opportunityIds);
    },
    enabled: !!repo && !!user?.id && opportunityIds.length > 0,
    staleTime: 30000, // Cache for 30 seconds
  });

  return {
    data,
    isLoading,
    error: error as Error | null,
  };
};


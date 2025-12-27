import { useMutation, useQueryClient } from "react-query";
import { useApi } from "@/common/context/ApiContext";

interface ToggleActiveParams {
  opportunityId: string;
  currentActive: boolean;
}

export const useToggleOpportunityActive = () => {
  const { repo } = useApi();
  const queryClient = useQueryClient();

  return useMutation(
    async ({ opportunityId, currentActive }: ToggleActiveParams) => {
      if (!repo?.opportunity) throw new Error("Repository not available");

      return await repo.opportunity.update({
        id: opportunityId,
        active: !currentActive,
      });
    },
    {
      onSuccess: () => {
        // Invalidate queries to refresh the opportunity list
        queryClient.invalidateQueries(["opportunities"]);
        queryClient.invalidateQueries(["homeOpportunities"]);
        // Visual feedback is provided by the badge status change (Active ↔ Paused)
      },
      onError: (error: any) => {
        // Log error for debugging, but don't interrupt user flow
        console.error("Error toggling opportunity active status:", error.message);
      },
    }
  );
};

import { useMutation, useQueryClient } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";

interface ToggleFavoriteParams {
  opportunityId: string;
  currentFavorited: boolean;
}

export const useToggleFavorite = () => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  return useMutation(
    async ({ opportunityId, currentFavorited }: ToggleFavoriteParams) => {
      if (!repo?.opportunity) throw new Error("Repository not available");
      if (!user?.id) throw new Error("User not authenticated");

      return await repo.opportunity.toggleFavorite(opportunityId, user.id);
    },
    {
      onMutate: async ({ opportunityId, currentFavorited }) => {
        if (!user?.id) return;

        // Cancel outgoing refetches to avoid overwriting optimistic update
        await queryClient.cancelQueries(["userFavorites", user.id]);

        // Snapshot previous value
        const previousFavorites = queryClient.getQueryData<string[]>([
          "userFavorites",
          user.id,
        ]);

        // Optimistically update favorites list
        queryClient.setQueryData<string[]>(["userFavorites", user.id], (old = []) => {
          if (currentFavorited) {
            // Remove from favorites
            return old.filter((id) => id !== opportunityId);
          } else {
            // Add to favorites
            return [...old, opportunityId];
          }
        });

        // Return context with snapshot for rollback
        return { previousFavorites, userId: user.id };
      },
      onError: (error: unknown, variables, context) => {
        // Rollback on error
        if (context?.previousFavorites && context?.userId) {
          queryClient.setQueryData(
            ["userFavorites", context.userId],
            context.previousFavorites
          );
        }
        console.error("Error toggling favorite:", error);
      },
      onSuccess: () => {
        // Invalidate queries to ensure consistency
        queryClient.invalidateQueries(["userFavorites", user?.id]);
        // Also invalidate opportunity queries to refresh any cached data
        queryClient.invalidateQueries(["opportunities"]);
        queryClient.invalidateQueries(["homeOpportunities"]);
      },
    }
  );
};


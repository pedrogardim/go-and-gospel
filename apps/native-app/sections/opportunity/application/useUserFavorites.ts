import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";
import { useMemo } from "react";

/**
 * Hook to fetch and manage user's favorited opportunity IDs
 * Returns a Set for O(1) lookup performance
 */
export const useUserFavorites = () => {
  const { repo } = useApi();
  const { user } = useUserStore();

  const { data: favoriteIds = [], isLoading, error } = useQuery({
    queryKey: ["userFavorites", user?.id],
    queryFn: async () => {
      if (!repo?.opportunity) throw new Error("Repository not available");
      if (!user?.id) throw new Error("User not authenticated");

      return await repo.opportunity.getUserFavorites(user.id);
    },
    enabled: !!repo?.opportunity && !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    onError: (error: unknown) => {
      console.error("[useUserFavorites] Error fetching favorites:", error);
    },
  });

  // Convert array to Set for O(1) lookup
  const favoritesSet = useMemo(() => {
    return new Set(favoriteIds);
  }, [favoriteIds]);

  /**
   * Check if an opportunity is favorited
   */
  const isFavorited = useMemo(() => {
    return (opportunityId: string): boolean => {
      return favoritesSet.has(opportunityId);
    };
  }, [favoritesSet]);

  return {
    favoriteIds,
    favoritesSet,
    isFavorited,
    isLoading,
    error,
  };
};


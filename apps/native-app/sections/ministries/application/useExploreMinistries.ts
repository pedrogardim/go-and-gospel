import { useMemo, useState, useCallback, useEffect } from "react";
import { useQuery } from "react-query";
import { useApi } from "@/context/ApiContext";
import { ExploreMinistry } from "@/ministries/domain/ExploreMinistry";
import { MinistryFilterState } from "@/ministries/application/useMinistryFilters";

const ITEMS_PER_PAGE = 15;
const VISITOR_MAX_ITEMS = 10;

interface UseExploreMinistriesParams {
  location: { lat: number; long: number } | null;
  filters: MinistryFilterState;
  search: string;
  isVisitor?: boolean;
}

const createQueryKey = (
  location: { lat: number; long: number } | null,
  filters: MinistryFilterState,
  search: string
) => [
  "explore-ministries",
  location?.lat,
  location?.long,
  filters.maxDistance,
  filters.areaIds.join(","),
  filters.verifiedOnly,
  filters.sortMode,
  search.trim(),
];

export const useExploreMinistries = ({
  location,
  filters,
  search,
  isVisitor = false,
}: UseExploreMinistriesParams) => {
  const { repo } = useApi();
  const [currentPage, setCurrentPage] = useState(0);

  const queryKey = useMemo(
    () => createQueryKey(location, filters, search),
    [location, filters, search]
  );

  const {
    data: rawMinistries = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<ExploreMinistry[]> => {
      if (!repo?.profileOrganization) {
        throw new Error("Repository not initialized");
      }

      let distance: number | null = 50;
      if ("maxDistance" in filters) {
        distance = filters.maxDistance;
      }

      // Visitors: no distance filter by default so the directory still loads
      const finalDistance = isVisitor ? null : distance;

      return repo.profileOrganization.exploreOrganizations({
        lat: location?.lat ?? null,
        long: location?.long ?? null,
        distance: finalDistance,
        search: search.trim() || null,
        areaIds: filters.areaIds,
        verifiedOnly: filters.verifiedOnly,
        sortMode: filters.sortMode,
      });
    },
    enabled: !!repo?.profileOrganization && (isVisitor || !!location),
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
    retry: 2,
    onError: (err) => {
      console.error("[useExploreMinistries] Error:", err);
    },
  });

  useEffect(() => {
    setCurrentPage(0);
  }, [queryKey]);

  const maxItems = isVisitor ? VISITOR_MAX_ITEMS : rawMinistries.length;

  const ministries = useMemo(() => {
    const endIdx = Math.min((currentPage + 1) * ITEMS_PER_PAGE, maxItems);
    return rawMinistries.slice(0, endIdx);
  }, [rawMinistries, currentPage, maxItems]);

  const hasMore = (currentPage + 1) * ITEMS_PER_PAGE < maxItems;

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [hasMore, isLoading]);

  return {
    ministries,
    loading: isLoading,
    loadingMore: isRefetching,
    error: error instanceof Error ? error.message : error?.toString() || null,
    hasMore,
    loadMore,
    refetch,
    totalCount: rawMinistries.length,
  };
};

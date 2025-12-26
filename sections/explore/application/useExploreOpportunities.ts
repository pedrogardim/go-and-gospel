import { useState, useEffect, useCallback, useMemo } from "react";
import { useQuery } from "react-query";
import { useApi } from "@/context/ApiContext";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { UserType } from "@/user/domain/User";
import { VolunteerSkill } from "@/user/domain/VolunteerSkill";
import { FilterState } from "@/explore/application/useExploreFilters";

type OpportunityWithMatch = Opportunity & { matchScore?: number };

const ITEMS_PER_PAGE = 15;
const VISITOR_MAX_ITEMS = 10;

interface UseExploreOpportunitiesParams {
  userType: UserType | null;
  location: { lat: number; long: number } | null;
  userSkills?: VolunteerSkill[];
  filters?: FilterState;
  organizationId?: string;
}

// Create query key based on parameters
const createQueryKey = (
  location: { lat: number; long: number } | null,
  filters: FilterState | undefined,
  userSkills: VolunteerSkill[],
  organizationId?: string
) => [
  "explore-opportunities",
  location?.lat,
  location?.long,
  filters?.maxDistance,
  filters?.categories?.join(","),
  filters?.dateRange?.start?.toISOString(),
  filters?.dateRange?.end?.toISOString(),
  filters?.period,
  filters?.duration,
  filters?.showFavoritesOnly,
  userSkills.sort().join(","), // Ensure consistent order for caching
  organizationId,
];

// Fetch opportunities function for useQuery
const fetchExploreOpportunities = async (
  location: { lat: number; long: number },
  filters: FilterState | undefined,
  userSkills: VolunteerSkill[],
  repo: any,
  organizationId?: string
): Promise<Opportunity[]> => {
  if (!repo?.opportunity) {
    throw new Error("Repository not initialized");
  }

  // console.log("fetchExploreOpportunities", location, filters, userSkills, organizationId);

  // If organizationId is provided, fetch organization's opportunities
  if (organizationId) {
    return await repo.opportunity.list("myOpportunities", organizationId);
  }

  // Otherwise, fetch explore opportunities
  // We pass the new filters to the repository
  return await repo.opportunity.exploreOpportunities({
    lat: location.lat,
    long: location.long,
    distance: filters?.maxDistance || 50,
    interests: userSkills,
    // Add new filters here (assuming repo supports them or we filter after)
    // If repo doesn't support them yet, we might need to filter manually here
    categories: filters?.categories,
    period: filters?.period,
    duration: filters?.duration,
    startDate: filters?.dateRange?.start,
    endDate: filters?.dateRange?.end,
  });
};

export const useExploreOpportunities = ({
  userType,
  location,
  userSkills = [],
  filters,
  organizationId,
}: UseExploreOpportunitiesParams) => {
  const { repo, client } = useApi();
  const [currentPage, setCurrentPage] = useState(0);

  // Calculate matching score for volunteers
  const calculateMatchScore = useCallback(
    (opportunity: Opportunity): number => {
      if (!userSkills || userSkills.length === 0) return 0;

      const matchingSkills =
        opportunity.requirements?.filter((req) => userSkills.some((skill) => skill === req)) || [];

      return (matchingSkills.length / (opportunity.requirements?.length || 1)) * 100;
    },
    [userSkills]
  );

  // Process opportunities with match scores and pagination
  const processOpportunities = useCallback(
    (data: Opportunity[]): OpportunityWithMatch[] => {
      let processedData: OpportunityWithMatch[] = data;

      // Manual client-side filtering if repo doesn't strictly support it yet (safe fallback)
      if (filters) {
         if (filters.showFavoritesOnly) {
           // TODO: Filter favorites
         }
         // Date range, periods etc could be double-checked here if needed
      }

      if (userType === UserType.Volunteer) {
        processedData = data.map((opp) => ({
          ...opp,
          matchScore: calculateMatchScore(opp),
        }));

        // Sort based on sortMode
        processedData.sort((a, b) => {
          // 1. Sort by sortMode
          if (filters?.sortMode === "recent") {
             const dateA = new Date(a.created_at || 0).getTime();
             const dateB = new Date(b.created_at || 0).getTime();
             return dateB - dateA; // Newest first
          }
          
          if (filters?.sortMode === "urgent") {
             // Assuming urgent logic (e.g. start_date soon or explicit urgent flag)
             // For now, let's say "start_date" soonest
             const dateA = new Date(a.start_date || a.created_at || 0).getTime();
             const dateB = new Date(b.start_date || b.created_at || 0).getTime();
             return dateA - dateB; 
          }

          // Default: "proximity" or "relevant"
          // Mix of matchScore and distance
          const scoreA = a.matchScore || 0;
          const scoreB = b.matchScore || 0;
          
          if (scoreA !== scoreB) return scoreB - scoreA;
          return (a.distance || 999) - (b.distance || 999);
        });
      }

      return processedData;
    },
    [userType, calculateMatchScore, filters]
  );

  // Query key for caching
  const queryKey = useMemo(
    () => createQueryKey(location, filters, userSkills, organizationId),
    [location, filters, userSkills, organizationId]
  );

  // Main query for fetching opportunities
  const {
    data: rawOpportunities = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey,
    queryFn: () => {
      // For organizations, location is not required
      if (organizationId) {
        return fetchExploreOpportunities(location!, filters, userSkills, repo, organizationId);
      }
      // For others, location is required
      return location
        ? fetchExploreOpportunities(location, filters, userSkills, repo)
        : Promise.resolve([]);
    },
    enabled: organizationId ? !!repo?.opportunity : !!location && !!repo?.opportunity,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onError: (error) => {
      console.error("Error fetching opportunities:", error);
    },
  });

  // Process opportunities with match scores
  const processedOpportunities = useMemo(
    () => processOpportunities(rawOpportunities),
    [rawOpportunities, processOpportunities]
  );

  // Paginated opportunities for current page
  const paginatedOpportunities = useMemo(() => {
    const maxItems = userType === null ? VISITOR_MAX_ITEMS : processedOpportunities.length;
    const startIdx = currentPage * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, maxItems);
    return processedOpportunities.slice(startIdx, endIdx);
  }, [processedOpportunities, currentPage, userType]);

  // Check if there are more items to load
  const hasMoreItems = useMemo(() => {
    const maxItems = userType === null ? VISITOR_MAX_ITEMS : processedOpportunities.length;
    return (currentPage + 1) * ITEMS_PER_PAGE < maxItems;
  }, [processedOpportunities, currentPage, userType]);

  // Real-time subscription for new opportunities
  useEffect(() => {
    if (!client || !location) return;

    const channel = client
      .channel("explore-opportunities")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "opportunities" },
        (payload) => {
          // Refetch when new opportunities are added
          refetch();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [client, location, refetch]);

  // Load more handler
  const loadMore = useCallback(() => {
    if (hasMoreItems && !isLoading) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [hasMoreItems, isLoading]);

  return {
    opportunities: paginatedOpportunities,
    loading: isLoading,
    loadingMore: isRefetching,
    error: error instanceof Error ? error.message : error?.toString() || "Unknown error",
    hasMore: hasMoreItems,
    loadMore,
    refetch, // Expose refetch for manual refresh
    totalCount: processedOpportunities.length, // Total available opportunities
  };
};

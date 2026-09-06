import { useState, useEffect, useCallback, useMemo } from "react";
import { useQuery } from "react-query";
import { useApi } from "@/context/ApiContext";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { UserType } from "@/user/domain/User";
import { VolunteerSkill } from "@/user/domain/VolunteerSkill";
import { FilterState } from "@/explore/application/useExploreFilters";
import { getDateRangeFromPreset } from "@/explore/utils/datePresets";

type OpportunityWithMatch = Opportunity & { matchScore?: number };

const ITEMS_PER_PAGE = 15;
const VISITOR_MAX_ITEMS = 10;

interface UseExploreOpportunitiesParams {
  userType: UserType | null;
  location: { lat: number; long: number } | null;
  userSkills?: Array<VolunteerSkill | number | string>;
  filters?: FilterState;
  organizationId?: string;
}

// Create query key based on parameters
const createQueryKey = (
  location: { lat: number; long: number } | null,
  filters: FilterState | undefined,
  userSkills: Array<VolunteerSkill | number | string>,
  organizationId?: string
) => {
  const dateRange = filters?.datePreset ? getDateRangeFromPreset(filters.datePreset) : null;
  return [
    "explore-opportunities",
    location?.lat,
    location?.long,
    filters?.maxDistance,
    filters?.categories?.join(","),
    dateRange?.start?.toISOString(),
    dateRange?.end?.toISOString(),
    filters?.datePreset,
    filters?.period,
    filters?.duration,
    filters?.showFavoritesOnly,
    filters?.sortMode, // Include sortMode in query key for proper cache invalidation
    [...userSkills].map(String).sort().join(","),
    organizationId,
  ];
};

// Fetch opportunities function for useQuery
const fetchExploreOpportunities = async (
  location: { lat: number; long: number } | null,
  filters: FilterState | undefined,
  userSkills: Array<VolunteerSkill | number | string>,
  repo: any,
  organizationId?: string,
  userType: UserType | null = null
): Promise<Opportunity[]> => {
  if (!repo?.opportunity) {
    throw new Error("Repository not initialized");
  }

  console.log("[useExploreOpportunities] Fetching opportunities", {
    hasLocation: !!location,
    userType,
    organizationId,
    filterCount: filters ? Object.keys(filters).length : 0,
    maxDistance: filters?.maxDistance,
  });

  // If organizationId is provided, fetch organization's opportunities
  if (organizationId) {
    return await repo.opportunity.list("myOpportunities", organizationId);
  }

  // For visitors (userType === null), allow fetching even without location
  // The RPC function handles NULL location gracefully
  // Otherwise, location is required for volunteers
  if (!location && userType !== null) {
    console.warn("[useExploreOpportunities] Location required for non-visitor users");
    return [];
  }

  // Convert date preset to date range
  const dateRange = filters?.datePreset ? getDateRangeFromPreset(filters.datePreset) : null;

  // Convert unlimited distance (null) to null for API
  // Default to 50km if filters is undefined or maxDistance is not set
  // For volunteers (userType !== null), always use at least 50km as default
  // IMPORTANT: If maxDistance is explicitly null, it means unlimited (no distance filter)
  const defaultDistance = 50;
  let distance: number | null;
  
  if (!filters) {
    // No filters, use default
    distance = defaultDistance;
  } else if ('maxDistance' in filters) {
    // Property exists, check its value
    if (filters.maxDistance === null) {
      // Explicitly null means unlimited
      distance = null;
    } else if (filters.maxDistance !== undefined) {
      // Use the provided value
      distance = filters.maxDistance;
    } else {
      // Property exists but is undefined, use default
      distance = defaultDistance;
    }
  } else {
    // Property doesn't exist, use default
    distance = defaultDistance;
  }

  // For volunteers, send distance (null = unlimited, number = specific distance)
  // For visitors, always send null (no distance filter)
  const finalDistance = userType === null ? null : distance;

  console.log("[useExploreOpportunities] Distance calculation", {
    userType,
    hasFilters: !!filters,
    filtersKeys: filters ? Object.keys(filters) : [],
    filtersMaxDistance: filters && 'maxDistance' in filters ? filters.maxDistance : 'NOT_IN_OBJECT',
    distance,
    finalDistance,
  });

  // Fetch explore opportunities
  const result = await repo.opportunity.exploreOpportunities({
    lat: location?.lat ?? null,
    long: location?.long ?? null,
    distance: finalDistance,
    interests: userSkills,
    categories: filters?.categories,
    period: filters?.period,
    duration: filters?.duration,
    startDate: dateRange?.start ?? null,
    endDate: dateRange?.end ?? null,
    sortMode: filters?.sortMode ?? "proximity", // Pass sort mode to database
  });

  console.log("[useExploreOpportunities] Fetched opportunities", {
    count: result.length,
    hasLocation: !!location,
  });

  return result;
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
        opportunity.requirements?.filter((req) =>
          userSkills.some((skill) => String(skill) === String(req))
        ) || [];

      return (matchingSkills.length / (opportunity.requirements?.length || 1)) * 100;
    },
    [userSkills]
  );

  // Process opportunities with match scores and pagination
  const processOpportunities = useCallback(
    (data: Opportunity[]): OpportunityWithMatch[] => {
      let processedData: OpportunityWithMatch[] = data;

      // Manual client-side filtering if repo doesn't strictly support it yet (safe fallback)
      // Note: Favorites filtering is handled in the feed screen component for better performance
      // Date range, periods etc could be double-checked here if needed

      // Calculate match scores for volunteers
      if (userType === UserType.Volunteer) {
        processedData = data.map((opp) => ({
          ...opp,
          matchScore: calculateMatchScore(opp),
        }));
      }

      // For volunteers with "proximity" sort, re-sort by match score first (since match scores
      // are calculated client-side and database can't know user skills)
      // For all other cases (recent, urgent, or non-volunteers), database handles sorting
      const sortMode = filters?.sortMode || "proximity";
      
      if (userType === UserType.Volunteer && sortMode === "proximity") {
        // Re-sort by match score (descending), then by distance (ascending)
        // Database already sorted by distance, but we need to prioritize match score
        processedData.sort((a, b) => {
          const scoreA = a.matchScore || 0;
          const scoreB = b.matchScore || 0;

          if (scoreA !== scoreB) {
            return scoreB - scoreA; // Higher match score first
          }
          // If match scores are equal, keep database order (distance, then created_at)
          return 0;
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
      return fetchExploreOpportunities(
        location,
        filters,
        userSkills,
        repo,
        organizationId,
        userType
      );
    },
    // Enable query if:
    // - Repository is available AND
    // - (Organization mode OR Visitor mode OR (Volunteer mode with location))
    enabled:
      !!repo?.opportunity &&
      (!!organizationId || userType === null || (userType !== null && !!location)),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onError: (error) => {
      console.error("[useExploreOpportunities] Error fetching opportunities:", error);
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
  // Subscribe even without location (for visitors)
  useEffect(() => {
    if (!client) return;

    const channel = client
      .channel("explore-opportunities")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "opportunities" },
        (payload) => {
          console.log("[useExploreOpportunities] New opportunity inserted, refetching");
          // Refetch when new opportunities are added
          refetch();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [client, refetch]);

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

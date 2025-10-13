import { useState, useEffect, useCallback, useMemo } from "react";
import { useQuery } from "react-query";
import { useApi } from "@/context/ApiContext";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { UserType } from "@/user/domain/User";
import { VolunteerSkill } from "@/user/domain/VolunteerSkill";

type OpportunityWithMatch = Opportunity & { matchScore?: number };

const ITEMS_PER_PAGE = 15;
const VISITOR_MAX_ITEMS = 10;

interface UseHomeOpportunitiesParams {
  userType: UserType | null;
  location: { lat: number; long: number } | null;
  userSkills?: VolunteerSkill[];
  maxDistance?: number;
  organizationId?: string;
}

// Create query key based on parameters
const createQueryKey = (
  location: { lat: number; long: number } | null,
  maxDistance: number,
  userSkills: VolunteerSkill[],
  organizationId?: string
) => [
  "home-opportunities",
  location?.lat,
  location?.long,
  maxDistance,
  userSkills.sort().join(","), // Ensure consistent order for caching
  organizationId,
];

// Fetch opportunities function for useQuery
const fetchHomeOpportunities = async (
  location: { lat: number; long: number },
  maxDistance: number,
  userSkills: VolunteerSkill[],
  repo: any,
  organizationId?: string
): Promise<Opportunity[]> => {
  if (!repo?.opportunity) {
    throw new Error("Repository not initialized");
  }

  console.log("fetchHomeOpportunities", location, maxDistance, userSkills, organizationId);

  // If organizationId is provided, fetch organization's opportunities
  if (organizationId) {
    return await repo.opportunity.list("myOpportunities", organizationId);
  }

  // Otherwise, fetch explore opportunities
  return await repo.opportunity.exploreOpportunities({
    lat: location.lat,
    long: location.long,
    distance: maxDistance,
    interests: userSkills,
  });
};

export const useHomeOpportunities = ({
  userType,
  location,
  userSkills = [],
  maxDistance = 999999,
  organizationId,
}: UseHomeOpportunitiesParams) => {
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

      if (userType === UserType.Volunteer) {
        processedData = data.map((opp) => ({
          ...opp,
          matchScore: calculateMatchScore(opp),
        }));

        // Sort by match score, then distance
        processedData.sort((a, b) => {
          const scoreA = a.matchScore || 0;
          const scoreB = b.matchScore || 0;
          if (scoreA !== scoreB) return scoreB - scoreA;
          return (a.distance || 999) - (b.distance || 999);
        });
      }

      return processedData;
    },
    [userType, calculateMatchScore]
  );

  // Query key for caching
  const queryKey = useMemo(
    () => createQueryKey(location, maxDistance, userSkills, organizationId),
    [location, maxDistance, userSkills, organizationId]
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
        return fetchHomeOpportunities(location!, maxDistance, userSkills, repo, organizationId);
      }
      // For others, location is required
      return location
        ? fetchHomeOpportunities(location, maxDistance, userSkills, repo)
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
      .channel("home-opportunities")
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

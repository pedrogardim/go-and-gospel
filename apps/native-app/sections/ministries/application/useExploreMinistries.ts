import { useMemo, useState, useCallback, useEffect } from "react";
import { useQuery } from "react-query";
import { useApi } from "@/context/ApiContext";
import { ExploreMinistry } from "@/ministries/domain/ExploreMinistry";
import { MinistryFilterState } from "@/ministries/application/useMinistryFilters";

const ITEMS_PER_PAGE = 15;
const VISITOR_MAX_ITEMS = 10;

const DEMO_MINISTRIES: ExploreMinistry[] = [
  {
    user_id: "bfbb7576-7074-4f1d-a619-7d636daca2a9",
    org_name: "Igreja Comunidade Vida Nova",
    description:
      "Igreja comprometida com a transformação social através do evangelho.",
    location_address: "Vila Mariana, São Paulo - SP",
    lat: -23.5505,
    long: -46.6333,
    is_verified: true,
    photo_url: "https://picsum.photos/seed/church1/400/400",
    distance: 2.4,
    areas: [
      {
        id: 1,
        area_name: "Igreja",
        icon: "church" as any,
        color: "blue",
        category: "mission-spiritual",
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    user_id: "879c5e73-c7c1-48cb-8bcd-67d5245517f2",
    org_name: "ONG Luz e Esperança",
    description: "Trabalho com crianças em situação de vulnerabilidade social.",
    location_address: "Centro, Rio de Janeiro - RJ",
    lat: -22.9068,
    long: -43.1729,
    is_verified: true,
    photo_url: "https://picsum.photos/seed/ngo1/400/400",
    distance: 12.1,
    areas: [
      {
        id: 2,
        area_name: "ONG",
        icon: "charity" as any,
        color: "purple",
        category: "organization-community",
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    user_id: "demo-ministry-3",
    org_name: "Agência Missão Brasil",
    description: "Mobilização missionária e envio de voluntários.",
    location_address: "Curitiba - PR",
    lat: -25.4284,
    long: -49.2733,
    is_verified: false,
    photo_url: "https://picsum.photos/seed/mission1/400/400",
    distance: 0.8,
    areas: [
      {
        id: 3,
        area_name: "Agência Missionária",
        icon: "earth" as any,
        color: "cyan",
        category: "mission-spiritual",
      },
    ],
    created_at: new Date().toISOString(),
  },
];

const supabaseUrl = process.env.EXPO_PUBLIC_SB_API_REST_URL || "";
const supabaseKey = process.env.EXPO_PUBLIC_SB_API_KEY || "";
const hasSupabaseEnv =
  /^https:\/\//.test(supabaseUrl) &&
  !/tu-proyecto|your[_-]?supabase|example|placeholder/i.test(supabaseUrl) &&
  supabaseKey.length > 20 &&
  !/your[_-]?supabase|placeholder|changeme/i.test(supabaseKey);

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
      // Demo data when Supabase env is not configured in this environment
      if (!hasSupabaseEnv) {
        const q = search.trim().toLowerCase();
        return DEMO_MINISTRIES.filter((m) => {
          if (filters.verifiedOnly && !m.is_verified) return false;
          if (
            filters.areaIds.length > 0 &&
            !m.areas?.some((a) => filters.areaIds.includes(a.id))
          ) {
            return false;
          }
          if (
            q &&
            !`${m.org_name} ${m.description || ""} ${m.location_address || ""}`
              .toLowerCase()
              .includes(q)
          ) {
            return false;
          }
          if (
            filters.maxDistance != null &&
            m.distance != null &&
            m.distance > filters.maxDistance
          ) {
            return false;
          }
          return true;
        });
      }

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
    enabled: !hasSupabaseEnv || (!!repo?.profileOrganization && (isVisitor || !!location)),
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

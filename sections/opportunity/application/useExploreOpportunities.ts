import { useEffect, useMemo, useState } from "react";
import { useQuery } from "react-query";
import { useForm } from "react-hook-form";
import { ExploreFilters, exploreFiltersSchema } from "../domain/ExploreFilters";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApi } from "@/common/context/ApiContext";

export const defaultFilters: ExploreFilters = {
  interests: [],
  organizationArea: [],
  distance: 0,
};

export const useExploreOpportunities = (location = { lat: 0, long: 0 }) => {
  const { client, repo } = useApi();
  const [focused, setFocused] = useState<string | null>(null);
  const filters = useForm<ExploreFilters>({
    resolver: zodResolver(exploreFiltersSchema),
    defaultValues: defaultFilters,
  });

  const filterValues = filters.getValues();

  const { data: opportunities, refetch } = useQuery({
    queryKey: ["opportunities", { ...filterValues, ...location }],
    queryFn: () => repo?.opportunity.exploreOpportunities({ ...filterValues, ...location }),
    enabled: !!client,
  });

  const opportunity = useMemo(
    () => opportunities?.find((o) => o.id === focused),
    [opportunities, focused]
  );

  return { focused, setFocused, opportunities, filters, opportunity, refetch };
};



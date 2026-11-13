import { useState, useCallback } from "react";

export interface MinistryFilterState {
  maxDistance: number | null;
  areaIds: number[];
  verifiedOnly: boolean;
  sortMode: "proximity" | "recent" | "name";
}

export const MINISTRY_INITIAL_STATE: MinistryFilterState = {
  maxDistance: 50,
  areaIds: [],
  verifiedOnly: false,
  sortMode: "proximity",
};

export const MINISTRY_MAXIMUM_STATE: MinistryFilterState = {
  maxDistance: null,
  areaIds: [],
  verifiedOnly: false,
  sortMode: "proximity",
};

export const useMinistryFilters = () => {
  const [filters, setFilters] = useState<MinistryFilterState>(MINISTRY_INITIAL_STATE);

  const updateFilter = useCallback((key: keyof MinistryFilterState, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const setAllFilters = useCallback((next: MinistryFilterState) => {
    setFilters(next);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(MINISTRY_INITIAL_STATE);
  }, []);

  const expandFiltersToMaximum = useCallback(() => {
    setFilters(MINISTRY_MAXIMUM_STATE);
  }, []);

  const activeFilterCount = (Object.keys(filters) as (keyof MinistryFilterState)[]).reduce(
    (count, key) => {
      if (key === "sortMode") return count;

      if (key === "maxDistance") {
        if (filters.maxDistance !== MINISTRY_INITIAL_STATE.maxDistance) {
          return count + 1;
        }
        return count;
      }

      if (JSON.stringify(filters[key]) !== JSON.stringify(MINISTRY_INITIAL_STATE[key])) {
        return count + 1;
      }
      return count;
    },
    0
  );

  return {
    filters,
    updateFilter,
    setAllFilters,
    clearFilters,
    expandFiltersToMaximum,
    activeFilterCount,
  };
};

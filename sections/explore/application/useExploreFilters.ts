import { useState, useCallback } from "react";

export interface FilterState {
  maxDistance: number;
  categories: number[]; // IDs of requirements/skills
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  period: "morning" | "afternoon" | "evening" | null;
  duration: number | null; // e.g. in hours
  showFavoritesOnly?: boolean;
  sortMode: "proximity" | "recent" | "urgent"; // Added sortMode
}

const INITIAL_STATE: FilterState = {
  maxDistance: 50, // Default 50km
  categories: [],
  dateRange: { start: null, end: null },
  period: null,
  duration: null,
  showFavoritesOnly: false,
  sortMode: "proximity",
};

export const useExploreFilters = () => {
  const [filters, setFilters] = useState<FilterState>(INITIAL_STATE);

  const updateFilter = useCallback((key: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(INITIAL_STATE);
  }, []);

  const activeFilterCount = Object.keys(filters).reduce((count, key) => {
    const k = key as keyof FilterState;
    if (k === "maxDistance" || k === "sortMode") return count; // Default doesn't count as active filter
    // Let's say if it differs from initial
    if (JSON.stringify(filters[k]) !== JSON.stringify(INITIAL_STATE[k])) {
      return count + 1;
    }
    return count;
  }, 0);

  return {
    filters,
    updateFilter,
    clearFilters,
    activeFilterCount,
  };
};

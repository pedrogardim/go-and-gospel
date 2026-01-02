import { useState, useCallback } from "react";
import { DatePreset } from "../utils/datePresets";

export interface FilterState {
  maxDistance: number | null;
  categories: number[]; // IDs of requirements/skills
  datePreset: DatePreset;
  period: "morning" | "afternoon" | "evening" | null;
  duration: number | null; // e.g. in hours
  showFavoritesOnly?: boolean;
  sortMode: "proximity" | "recent" | "urgent"; // Added sortMode
}

export const INITIAL_STATE: FilterState = {
  maxDistance: 50, // Default 50km
  categories: [],
  datePreset: "any", // Default: any date
  period: null,
  duration: null,
  showFavoritesOnly: false,
  sortMode: "proximity",
};

// Maximum/expanded filter state - most inclusive values
export const MAXIMUM_STATE: FilterState = {
  maxDistance: null, // Unlimited distance
  categories: [], // All categories
  datePreset: "any", // Any date
  period: null, // Any period
  duration: null, // Any duration
  showFavoritesOnly: false, // Include all, not just favorites
  sortMode: "proximity", // Keep default sort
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

  const expandFiltersToMaximum = useCallback(() => {
    setFilters(MAXIMUM_STATE);
  }, []);

  const activeFilterCount = Object.keys(filters).reduce((count, key) => {
    const k = key as keyof FilterState;

    // Sort mode doesn't count as active filter (it's a separate control)
    if (k === "sortMode") return count;

    // Safely check if property exists before accessing
    if (!(k in filters)) return count;

    // maxDistance: count as active if different from initial (50) OR if unlimited (null)
    if (k === "maxDistance") {
      if (filters[k] !== INITIAL_STATE.maxDistance) {
        return count + 1;
      }
      return count;
    }

    // Date preset "any" doesn't count as active filter
    if (k === "datePreset" && filters[k] === "any") return count;

    // Count if it differs from initial state
    if (JSON.stringify(filters[k]) !== JSON.stringify(INITIAL_STATE[k])) {
      return count + 1;
    }
    return count;
  }, 0);

  return {
    filters,
    updateFilter,
    clearFilters,
    expandFiltersToMaximum,
    activeFilterCount,
  };
};

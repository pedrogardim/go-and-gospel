import { SupabaseClient } from "@supabase/supabase-js";
import { Repository, SupabaseFilter } from "@/interface/repository";

import { Opportunity, OpportunityViewInput } from "../domain/Opportunity";
import { ExploreFiltersInput } from "../domain/ExploreFilters";
import { OpportunityListTypes } from "../domain/OpportunityListType";
import { isOpportunityListed } from "../domain/isOpportunityListed";

export class OpportunityRepository extends Repository<Opportunity> {
  constructor(client: SupabaseClient) {
    super("opportunities", client);
  }

  // Override get method to use view for reads
  get = async (filters?: SupabaseFilter | SupabaseFilter[], select?: string) => {
    let query = this.client.from("opportunity_view").select(select || "*");

    if (filters) {
      if (Array.isArray(filters[0])) {
        (filters as SupabaseFilter[]).forEach((filter) => {
          const [column, operator, value] = filter;
          query = (query as any)[operator](column, value);
        });
      } else if (filters.length === 3) {
        const [column, operator, value] = filters as SupabaseFilter;
        query = (query as any)[operator](column, value);
      }
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as unknown as Opportunity[];
  };

  // Override getById method to use view for reads
  getById = async (id: string | number, select?: string) => {
    const { data, error } = await this.client
      .from("opportunity_view")
      .select(select || "*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as unknown as Opportunity;
  };

  // Apply filters and location
  exploreOpportunities = async (input: ExploreFiltersInput): Promise<Opportunity[]> => {
    console.log("[OpportunityRepository] exploreOpportunities called", {
      hasLocation: input.lat !== null && input.long !== null,
      distance: input.distance,
      requirementsCount: input.categories?.length || input.interests?.length || 0,
    });

    // If specific categories are selected, use them as requirements. Otherwise use user interests.
    // We cast interests/categories to any[] to avoid strict type issues with RPC if it expects int[] but we have strings.
    // Assuming backend handles or we rely on the relaxed types.
    const requirements =
      input.categories && input.categories.length > 0 ? input.categories : input.interests;

    // RPC function accepts NULL for lat/long and distance
    // When distance is NULL, no distance filtering is applied (shows all opportunities)
    const rpcParams = {
      p_lat: input.lat ?? null,
      p_long: input.long ?? null,
      p_max_distance: input.distance ?? null, // null = no distance filter
      p_requirements: requirements ?? null,
      p_start_date: input.startDate ?? null,
      p_end_date: input.endDate ?? null,
      p_sort_mode: input.sortMode ?? "proximity", // Pass sort mode to database
    };

    console.log("[OpportunityRepository] Calling RPC with params:", {
      ...rpcParams,
      p_requirements: Array.isArray(rpcParams.p_requirements)
        ? `${rpcParams.p_requirements.length} items`
        : rpcParams.p_requirements,
    });

    const { data, error } = await this.client.rpc("explore_opportunities", rpcParams);

    if (error) {
      console.error("[OpportunityRepository] RPC error:", {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      throw error;
    }

    console.log("[OpportunityRepository] RPC returned opportunities", {
      count: data?.length || 0,
      sample: data?.[0] ? { id: data[0].id, title: data[0].title } : null,
    });

    let opportunities = (data as Opportunity[]).filter((opp) =>
      isOpportunityListed(opp.end_date)
    );

    // Client-side filtering for fields not handled by RPC
    if (input.period || input.duration || input.startDate || input.endDate) {
      opportunities = opportunities.filter((opp) => {
        // Filter by Period
        if (input.period && opp.period !== input.period) return false;

        // Filter by Duration (exact match or <= ?) Assuming exact or similar
        // If duration is logic (e.g. "less than 4 hours"), we'd need more logic.
        // For now assuming exact match if provided.
        if (input.duration && opp.duration !== input.duration) return false;

        // Filter by Date Range
        if (input.startDate || input.endDate) {
          if (!opp.start_date && !opp.end_date) return false; // If no date on opp, excludes it?
          // TODO: Implement proper overlap logic.
          // For now, if opp start_date is after filter start_date
          const oppStart = opp.start_date ? new Date(opp.start_date) : null;
          // const oppEnd = opp.end_date ? new Date(opp.end_date) : null;

          if (input.startDate && oppStart && oppStart < input.startDate) return false;
          if (input.endDate && oppStart && oppStart > input.endDate) return false;
        }

        return true;
      });
    }

    return opportunities;
  };

  // for when we have millions of opportunities :)
  getOpportunitiesOnView = async (view: OpportunityViewInput): Promise<Opportunity[]> => {
    const { data, error } = await this.client.rpc("opportunities_in_view", view);
    if (error) {
      console.error("Error fetching data:", error);
      throw error;
    }

    return data as Opportunity[];
  };

  list = async (mode: OpportunityListTypes, userId: string) => {
    const listOpportunityFilters = {
      myOpportunities: [["org_user_id", "eq", userId]],
      applied: [
        ["approved", "eq", true],
        ["active", "eq", true],
        ["applications.user_id", "eq", userId],
      ],
    }[mode] as SupabaseFilter | SupabaseFilter[];

    const select = `*, profiles_organizations!org_user_id(org_name, photo_url),${
      mode === "applied" ? "applications!inner(*)" : "applications(*)"
    }`;

    return await this.get(listOpportunityFilters, select);
  };

  // =====================================================
  // Favorites Methods
  // =====================================================

  /**
   * Toggle favorite status for an opportunity
   * @param opportunityId - The opportunity ID
   * @param userId - The user ID
   * @returns Promise<boolean> - The new favorite state (true if favorited, false if unfavorited)
   */
  toggleFavorite = async (opportunityId: string, userId: string): Promise<boolean> => {
    // First check if already favorited
    const { data: existing } = await this.client
      .from("favorites")
      .select("user_id")
      .eq("user_id", userId)
      .eq("opportunity_id", opportunityId)
      .single();

    if (existing) {
      // Delete if exists (unfavorite)
      const { error } = await this.client
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq("opportunity_id", opportunityId);

      if (error) throw error;
      return false;
    } else {
      // Insert if doesn't exist (favorite)
      const { error } = await this.client.from("favorites").insert({
        user_id: userId,
        opportunity_id: opportunityId,
      });

      if (error) throw error;
      return true;
    }
  };

  /**
   * Get all favorited opportunity IDs for a user
   * @param userId - The user ID
   * @returns Promise<string[]> - Array of favorited opportunity IDs
   */
  getUserFavorites = async (userId: string): Promise<string[]> => {
    const { data, error } = await this.client
      .from("favorites")
      .select("opportunity_id")
      .eq("user_id", userId);

    if (error) throw error;
    return (data || []).map((fav) => fav.opportunity_id as string);
  };

  /**
   * Check if an opportunity is favorited by a user
   * @param opportunityId - The opportunity ID
   * @param userId - The user ID
   * @returns Promise<boolean> - True if favorited, false otherwise
   */
  isFavorited = async (opportunityId: string, userId: string): Promise<boolean> => {
    const { data, error } = await this.client
      .from("favorites")
      .select("user_id")
      .eq("user_id", userId)
      .eq("opportunity_id", opportunityId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 is "not found" which is expected when not favorited
      throw error;
    }

    return !!data;
  };
}

import { SupabaseClient } from "@supabase/supabase-js";
import { Repository, SupabaseFilter } from "@/interface/repository";

import { Opportunity, OpportunityViewInput } from "../domain/Opportunity";
import { ExploreFiltersInput } from "../domain/ExploreFilters";
import { OpportunityListTypes } from "../domain/OpportunityListType";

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
    return data as Opportunity[];
  };

  // Override getById method to use view for reads
  getById = async (id: string, select?: string) => {
    const { data, error } = await this.client
      .from("opportunity_view")
      .select(select || "*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as Opportunity;
  };

  // Apply filters and location
  exploreOpportunities = async (input: ExploreFiltersInput): Promise<Opportunity[]> => {
    const { data, error } = await this.client.rpc("explore_opportunities", {
      p_lat: input.lat,
      p_long: input.long,
      p_max_distance: input.distance,
      p_requirements: input.interests,
    });
    if (error) throw error;
    return data as Opportunity[];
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
}

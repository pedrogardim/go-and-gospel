import { Repository } from "@/interface/repository";
import { ProfileOrganization } from "../domain/ProfileOrganization";
import { SupabaseClient } from "@supabase/supabase-js";
import {
  ExploreMinistriesInput,
  ExploreMinistry,
} from "@/ministries/domain/ExploreMinistry";
import { OrganizationAreaDB } from "../domain/OrganizationAreaDB";

export class ProfileOrganizationRepository extends Repository<ProfileOrganization> {
  constructor(client: SupabaseClient) {
    super("profiles_organizations", client);
  }

  getByUserId = async (userId: string): Promise<ProfileOrganization | null> => {
    const { data, error } = await this.client
      .from("profiles_organizations_view")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      // Fallback to base table if view is not available yet
      const fallback = await this.client
        .from(this.tableName)
        .select("*")
        .eq("user_id", userId)
        .single();

      if (fallback.error) return null;
      return fallback.data as ProfileOrganization;
    }

    return data as ProfileOrganization;
  };

  updateByUserId = async (
    userId: string,
    updatedData: Partial<Omit<ProfileOrganization, "user_id" | "created_at">>
  ): Promise<ProfileOrganization> => {
    const { data, error } = await this.client
      .from(this.tableName)
      .update(updatedData)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) throw error;
    return data as ProfileOrganization;
  };

  exploreOrganizations = async (input: ExploreMinistriesInput): Promise<ExploreMinistry[]> => {
    const rpcParams = {
      p_lat: input.lat ?? null,
      p_long: input.long ?? null,
      p_max_distance: input.distance ?? null,
      p_search: input.search?.trim() ? input.search.trim() : null,
      p_area_ids: input.areaIds && input.areaIds.length > 0 ? input.areaIds : null,
      p_verified_only: input.verifiedOnly ?? false,
      p_sort_mode: input.sortMode ?? "proximity",
    };

    const { data, error } = await this.client.rpc("explore_organizations", rpcParams);

    if (!error) {
      return ((data || []) as ExploreMinistry[]).map((item) => ({
        ...item,
        areas: (item.areas || []) as OrganizationAreaDB[],
      }));
    }

    console.warn(
      "[ProfileOrganizationRepository] explore_organizations RPC unavailable, using fallback:",
      error.message
    );
    return this.exploreOrganizationsFallback(input);
  };

  private exploreOrganizationsFallback = async (
    input: ExploreMinistriesInput
  ): Promise<ExploreMinistry[]> => {
    // Prefer view (has lat/long); fall back to base table
    let rows: any[] | null = null;

    const viewResult = await this.client.from("profiles_organizations_view").select("*");
    if (!viewResult.error) {
      rows = viewResult.data;
    } else {
      const tableResult = await this.client.from(this.tableName).select("*");
      if (tableResult.error) throw tableResult.error;
      rows = tableResult.data;
    }

    const { data: mappings } = await this.client
      .from("organization_areas_mapping")
      .select("user_id, area_id, organization_areas(id, area_name, icon, color, category)");

    const areasByUser = new Map<string, OrganizationAreaDB[]>();
    (mappings || []).forEach((row: any) => {
      const area = row.organization_areas as OrganizationAreaDB | null;
      if (!area) return;
      const list = areasByUser.get(row.user_id) || [];
      list.push(area);
      areasByUser.set(row.user_id, list);
    });

    const search = input.search?.trim().toLowerCase();
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    let results: ExploreMinistry[] = (rows || []).map((row) => {
      const lat = row.lat ?? null;
      const long = row.long ?? null;
      let distance: number | null = null;
      if (
        input.lat != null &&
        input.long != null &&
        typeof lat === "number" &&
        typeof long === "number"
      ) {
        distance = haversineKm(input.lat, input.long, lat, long);
      }

      return {
        user_id: row.user_id,
        org_name: row.org_name,
        website: row.website,
        cnpj: row.cnpj,
        description: row.description,
        location_address: row.location_address,
        lat,
        long,
        is_verified: row.is_verified,
        reference_point: row.reference_point,
        photo_url: row.photo_url,
        created_at: row.created_at,
        updated_at: row.updated_at,
        distance,
        areas: areasByUser.get(row.user_id) || [],
      };
    });

    if (input.verifiedOnly) {
      results = results.filter((r) => r.is_verified);
    }

    if (search) {
      results = results.filter(
        (r) =>
          r.org_name?.toLowerCase().includes(search) ||
          r.description?.toLowerCase().includes(search) ||
          r.location_address?.toLowerCase().includes(search)
      );
    }

    if (input.areaIds && input.areaIds.length > 0) {
      const wanted = new Set(input.areaIds);
      results = results.filter((r) => r.areas?.some((a) => wanted.has(a.id)));
    }

    if (input.distance != null && input.lat != null && input.long != null) {
      results = results.filter(
        (r) => r.distance != null && r.distance <= (input.distance as number)
      );
    }

    const sortMode = input.sortMode ?? "proximity";
    results.sort((a, b) => {
      if (sortMode === "name") {
        return (a.org_name || "").localeCompare(b.org_name || "");
      }
      if (sortMode === "recent") {
        return (b.created_at || "").localeCompare(a.created_at || "");
      }
      const da = a.distance ?? Number.POSITIVE_INFINITY;
      const db = b.distance ?? Number.POSITIVE_INFINITY;
      if (da !== db) return da - db;
      return (b.created_at || "").localeCompare(a.created_at || "");
    });

    return results;
  };
}

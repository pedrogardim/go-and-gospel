import { Repository } from "@/interface/repository";
import { ProfileOrganization } from "../domain/ProfileOrganization";
import { SupabaseClient } from "@supabase/supabase-js";

export class ProfileOrganizationRepository extends Repository<ProfileOrganization> {
  constructor(client: SupabaseClient) {
    super("profiles_organizations", client);
  }

  getByUserId = async (userId: string): Promise<ProfileOrganization | null> => {
    const { data, error } = await this.client
      .from<string, any>(this.tableName)
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) return null;
    
    // Compute lat/long from location_geography if it exists
    // location_geography is in WKT format: POINT(longitude latitude)
    if (data?.location_geography) {
      const match = data.location_geography.match(/POINT\(([^ ]+) ([^ ]+)\)/);
      if (match) {
        data.long = parseFloat(match[1]); // longitude is first in WKT
        data.lat = parseFloat(match[2]);   // latitude is second in WKT
      }
    }
    
    return data as ProfileOrganization;
  };

  updateByUserId = async (
    userId: string,
    updatedData: Partial<Omit<ProfileOrganization, "user_id" | "created_at">>
  ): Promise<ProfileOrganization> => {
    const { data, error } = await this.client
      .from<string, ProfileOrganization>(this.tableName)
      .update(updatedData as any)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) throw error;
    return data as ProfileOrganization;
  };
}



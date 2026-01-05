import { Repository } from "@/interface/repository";
import { ProfileOrganization } from "../domain/ProfileOrganization";
import { SupabaseClient } from "@supabase/supabase-js";

export class ProfileOrganizationRepository extends Repository<ProfileOrganization> {
  constructor(client: SupabaseClient) {
    super("profiles_organizations", client);
  }

  getByUserId = async (userId: string): Promise<ProfileOrganization | null> => {
    const { data, error } = await this.client
      .from<string, ProfileOrganization>(this.tableName)
      .select(
        `
        *,
        lat:ST_Y(location_geography::geometry),
        long:ST_X(location_geography::geometry)
        `
      )
      .eq("user_id", userId)
      .single();

    if (error) return null;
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



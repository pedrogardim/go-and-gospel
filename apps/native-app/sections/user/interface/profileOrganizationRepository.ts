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
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) return null;
    return data as ProfileOrganization;
  };
}



import { Repository } from "@/interface/repository";
import { ProfileVolunteer } from "../domain/ProfileVolunteer";
import { SupabaseClient } from "@supabase/supabase-js";

export class ProfileVolunteerRepository extends Repository<ProfileVolunteer> {
  constructor(client: SupabaseClient) {
    super("profiles_volunteers", client);
  }

  getByUserId = async (userId: string): Promise<ProfileVolunteer | null> => {
    const { data, error } = await this.client
      .from<string, ProfileVolunteer>(this.tableName)
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) return null;
    return data as ProfileVolunteer;
  };
}



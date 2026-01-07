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

  updateByUserId = async (
    userId: string,
    updatedData: Partial<Omit<ProfileVolunteer, "user_id" | "created_at" | "updated_at">>
  ): Promise<ProfileVolunteer> => {
    const { data, error } = await this.client
      .from<string, ProfileVolunteer>(this.tableName)
      .update(updatedData as any)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) throw error;
    return data as ProfileVolunteer;
  };
}



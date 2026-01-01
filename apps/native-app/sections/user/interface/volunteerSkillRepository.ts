import { Repository } from "@/interface/repository";
import { VolunteerSkillDB } from "../domain/VolunteerSkillDB";
import { SupabaseClient } from "@supabase/supabase-js";

export class VolunteerSkillRepository extends Repository<VolunteerSkillDB> {
  constructor(client: SupabaseClient) {
    super("volunteer_skills", client);
  }

  getAll = async (): Promise<VolunteerSkillDB[]> => {
    const { data, error } = await this.client
      .from<string, VolunteerSkillDB>(this.tableName)
      .select("*")
      .order("skill_name", { ascending: true });

    if (error) throw error;
    return data as VolunteerSkillDB[];
  };
}

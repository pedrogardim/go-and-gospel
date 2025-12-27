import { Repository } from "@/interface/repository";
import { OrganizationAreaDB } from "../domain/OrganizationAreaDB";
import { SupabaseClient } from "@supabase/supabase-js";

export class OrganizationAreaRepository extends Repository<OrganizationAreaDB> {
  constructor(client: SupabaseClient) {
    super("organization_areas", client);
  }

  getAll = async (): Promise<OrganizationAreaDB[]> => {
    const { data, error } = await this.client
      .from<string, OrganizationAreaDB>(this.tableName)
      .select("*")
      .order("area_name", { ascending: true });

    if (error) throw error;
    return data as OrganizationAreaDB[];
  };
}

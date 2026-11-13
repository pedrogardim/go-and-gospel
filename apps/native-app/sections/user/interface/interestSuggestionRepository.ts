import { SupabaseClient } from "@supabase/supabase-js";
import { InterestSuggestion } from "../domain/InterestSuggestion";

export class InterestSuggestionRepository {
  constructor(private client: SupabaseClient) {}

  create = async (input: {
    user_id: string;
    suggested_name: string;
  }): Promise<InterestSuggestion> => {
    const { data, error } = await this.client
      .from("interest_suggestions")
      .insert({
        user_id: input.user_id,
        suggested_name: input.suggested_name.trim(),
        status: "pending",
      })
      .select("*")
      .single();

    if (error) throw error;
    return data as InterestSuggestion;
  };
}

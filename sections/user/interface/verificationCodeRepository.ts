import { SupabaseClient } from "@supabase/supabase-js";
import { Repository } from "@/interface/repository";
import { VerificationCodeData } from "../domain/VerificationCode";

export class VerificationCodeRepository extends Repository<VerificationCodeData> {
  constructor(client: SupabaseClient) {
    super("verification_code", client);
  }

  verifyUserWithCode = async (userId: string, code: string): Promise<string> => {
    if (!userId || !code) throw "Invalid user id or code";
    
    const { data, error } = await this.client.rpc("verify_user_with_code", {
      p_user_id: userId,
      p_verification_code: code,
    });

    if (error) throw error;
    if (data !== "SUCCESS") throw new Error(data);

    return data;
  };
}




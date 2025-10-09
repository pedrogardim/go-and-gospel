import { t } from "i18next";
import { z } from "zod";

export const verificationCodeSchema = z.object({
  code: z.string().min(6, t("user.verificationCode.errors.invalid")),
});

export type VerificationCode = z.infer<typeof verificationCodeSchema>;

export type VerificationCodeData = {
  id: number;
  description?: string;
  code: string;
  created_by_user_id?: string;
  created_at: string;
  usage_limit?: number;
};




import * as z from "zod";

export const sendOtpSchema = z.object({
  email: z.string().email(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  token: z.string().min(6, "Code must be at least 6 characters"),
});

export type SendOtpFields = z.infer<typeof sendOtpSchema>;
export type VerifyOtpFields = z.infer<typeof verifyOtpSchema>;

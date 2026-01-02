import * as z from "zod";

export const applicationSubmissionSchema = z.object({
  message: z.string().optional().default(""),
});

export type ApplicationSubmission = z.infer<typeof applicationSubmissionSchema>;

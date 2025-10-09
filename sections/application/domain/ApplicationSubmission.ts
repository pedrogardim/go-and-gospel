import * as z from "zod";
import { t } from "i18next";

export const applicationSubmissionSchema = z.object({
  message: z.string().min(40, t("applications.submission.errors.message")),
});

export type ApplicationSubmission = z.infer<typeof applicationSubmissionSchema>;



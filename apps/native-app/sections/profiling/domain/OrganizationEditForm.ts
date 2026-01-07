import * as z from "zod";
import { LocationValue } from "@/maps/components/LocationAutocomplete";
import { t } from "i18next";

export const organizationEditSchema = z.object({
  org_name: z.string().min(3, "Organization name must be at least 3 characters"),
  description: z.string().optional(),
  website: z
    .string()
    .optional()
    .refine(
      (val) => !val || val === "" || z.string().url().safeParse(val).success,
      "Please enter a valid URL"
    ),
  cnpj: z.string().optional(),
  photo_url: z.string().optional(),
  location: z
    .object({
      locationName: z.string(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      latitude: z.number(),
      longitude: z.number(),
    })
    .refine(
      (val) => {
        // If location is provided, both latitude and longitude must be present
        if (val) {
          return val.latitude !== undefined && val.longitude !== undefined;
        }
        return true;
      },
      {
        message: t("onboarding.organization.info.location.error", "Location coordinates are required"),
      }
    )
    .optional(),
  organizationType: z.array(z.string()).max(1, "Please select only one organization type").optional(),
});

export type OrganizationEditFields = z.infer<typeof organizationEditSchema>;


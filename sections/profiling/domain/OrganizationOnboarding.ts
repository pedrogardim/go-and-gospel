import * as z from "zod";

export const organizationOnboardingSchema = z.object({
  organizationName: z.string().min(3, "Organization name must be at least 3 characters"),
  organizationType: z
    .array(z.string())
    .min(1, "Please select an organization type")
    .max(1, "Please select only one type"),
  location: z.object(
    {
      locationName: z.string(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      latitude: z.number(),
      longitude: z.number(),
    },
    {
      required_error: "Location is required",
    }
  ),
});

export type OrganizationOnboardingFields = z.infer<typeof organizationOnboardingSchema>;

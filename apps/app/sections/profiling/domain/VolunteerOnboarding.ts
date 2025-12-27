import * as z from "zod";

export const volunteerOnboardingSchema = z.object({
  skills: z
    .array(z.string(), {
      required_error: "Please select at least one skill",
    })
    .min(1, "Please select at least one skill")
    .max(10, "You can select up to 10 skills"),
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

export type VolunteerOnboardingFields = z.infer<typeof volunteerOnboardingSchema>;

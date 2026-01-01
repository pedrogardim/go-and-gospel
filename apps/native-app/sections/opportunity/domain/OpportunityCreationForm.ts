import * as z from "zod";

export const createOpportunityCreationSchema = (t: (key: string) => string) =>
  z.object({
    title: z.string().min(1, t("opportunity.creation.error.title")),
    description: z
      .string()
      .min(1, t("opportunity.creation.error.description"))
      .max(150, t("opportunity.creation.error.descriptionMax")),
    requirements: z.array(z.number()).min(1, t("opportunity.creation.error.requirements")),
    location: z.object({
      locationName: z.string(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string(),
      latitude: z.number(),
      longitude: z.number(),
    }),
    start_date: z.date(),
    period: z.enum(["morning", "afternoon", "evening"]).optional(),
    duration: z.number().optional(),
    images: z.array(z.string()).optional(),
    end_date: z.date().optional(),
    vacancies: z.number().min(1, t("opportunity.creation.error.vacancies")).optional(),
    contact_name: z.string().optional(),
    contact_email: z.string().email().optional(),
    contact_phone: z.string().optional(),
    active: z.boolean().optional(),
  });

export type OpportunityCreationForm = {
  title: string;
  description: string;
  requirements: number[];
  location: {
    locationName: string;
    city?: string;
    state?: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  start_date: Date;
  period?: "morning" | "afternoon" | "evening";
  duration?: number;
  images?: string[];
  end_date?: Date;
  vacancies?: number;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  active?: boolean;
};

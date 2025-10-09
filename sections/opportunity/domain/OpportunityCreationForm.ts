import * as z from "zod";
import { opportunityTypes, OpportunityType } from "./OpportunityType";

export const opportunityCreationSchema = z.object({
  title: z.string().min(1, "opportunities.creation.errors.title"),
  description: z.string().min(1, "opportunities.creation.errors.description"),
  requirements: z
    .array(z.enum(Object.keys(opportunityTypes) as [OpportunityType, ...OpportunityType[]]))
    .min(1, "opportunities.creation.errors.requirements"),
  duration: z.number().min(1, "opportunities.creation.errors.duration"),
  images: z.array(z.string()).min(1, "opportunities.creation.errors.images"),
  location: z.object({
    lat: z.number(),
    long: z.number(),
    name: z.string(),
    country: z.string(),
  }),
  start_date: z.date().optional(),
  end_date: z.date().optional(),
  vacancies: z.number().min(1, "opportunities.creation.errors.vacancies").optional(),
  contact_name: z.string().optional(),
  contact_email: z.string().email().optional(),
  contact_phone: z.string().optional(),
});

export type OpportunityCreationForm = z.infer<typeof opportunityCreationSchema>;



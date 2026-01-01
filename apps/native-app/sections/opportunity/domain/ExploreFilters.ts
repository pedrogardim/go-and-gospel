import * as z from "zod";
import { OrganizationArea, organizationAreas } from "@/user/domain/OrganizationArea";

export const exploreFiltersSchema = z.object({
  interests: z.array(z.number()).optional(),
  organizationArea: z
    .array(z.enum(Object.keys(organizationAreas) as [OrganizationArea, ...OrganizationArea[]]))
    .optional(),
  distance: z.number().optional(),
});

export type ExploreFilters = z.infer<typeof exploreFiltersSchema>;

export interface ExploreFiltersInput {
  lat: number;
  long: number;
  distance: number;
  interests?: string[] | number[]; // Relaxed type
  categories?: number[];
  period?: "morning" | "afternoon" | "evening" | null;
  duration?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
}

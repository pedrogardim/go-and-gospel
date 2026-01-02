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
  lat: number | null;
  long: number | null;
  distance: number | null; // null = no distance filtering (show all opportunities)
  interests?: string[] | number[]; // Relaxed type
  categories?: number[];
  period?: "morning" | "afternoon" | "evening" | null;
  duration?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
  sortMode?: "proximity" | "recent" | "urgent"; // Sort mode for database sorting
}

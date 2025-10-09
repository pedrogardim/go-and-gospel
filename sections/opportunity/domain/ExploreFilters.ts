import * as z from "zod";
import { OpportunityType, opportunityTypes } from "./OpportunityType";
import { OrganizationArea, organizationAreas } from "@/user/domain/OrganizationArea";

export const exploreFiltersSchema = z.object({
  interests: z
    .array(z.enum(Object.keys(opportunityTypes) as [OpportunityType, ...OpportunityType[]]))
    .optional(),
  organizationArea: z
    .array(z.enum(Object.keys(organizationAreas) as [OrganizationArea, ...OrganizationArea[]]))
    .optional(),
  distance: z.number().optional(),
});

export type ExploreFilters = z.infer<typeof exploreFiltersSchema>;

export type ExploreFiltersInput = ExploreFilters & { lat: number; long: number };



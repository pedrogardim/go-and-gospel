import { MaterialIconType } from "@/components/ui";

export type OrganizationAreaDB = {
  id: number;
  area_name: string;
  icon: MaterialIconType;
  color: string;
  category: string;
  created_at?: string;
};

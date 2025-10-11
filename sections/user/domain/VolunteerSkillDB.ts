import { MaterialIconType } from "@/components/ui";

export type VolunteerSkillDB = {
  id: number;
  skill_name: string;
  icon: MaterialIconType;
  color: string;
  category: string;
  created_at?: string;
};

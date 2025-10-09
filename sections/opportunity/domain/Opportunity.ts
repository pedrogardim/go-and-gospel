import { OpportunityType } from "./OpportunityType";
import { ProfileOrganization } from "@/user/domain/ProfileOrganization";

export type Opportunity = {
  id: string;
  org_user_id: string;
  title: string;
  description: string;
  start_date?: Date | null;
  end_date?: string;
  images?: string[];
  location_address?: string;
  profiles_organizations?: ProfileOrganization;
  requirements: OpportunityType[];
  duration?: number | null;
  distance?: number;
  lat?: number;
  long?: number;
  country?: string;
  active?: boolean;
  approved?: boolean;
  vacancies?: number;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  created_at?: string;
  updated_at?: string;
};

export type OpportunityViewInput = {
  min_lat: number;
  min_long: number;
  max_lat: number;
  max_long: number;
};



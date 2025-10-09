import { OrganizationArea } from "./OrganizationArea";

export type ProfileOrganization = {
  user_id: string;
  org_name: string;
  website?: string;
  cnpj?: string;
  description?: string;
  location_address?: string;
  lat?: number;
  long?: number;
  is_verified: boolean;
  reference_point?: string;
  photo_url?: string;
  areas?: OrganizationArea[];
  created_at?: string;
  updated_at?: string;
};



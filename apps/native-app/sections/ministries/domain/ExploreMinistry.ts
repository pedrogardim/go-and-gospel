import { OrganizationAreaDB } from "@/user/domain/OrganizationAreaDB";

export type ExploreMinistry = {
  user_id: string;
  org_name: string;
  website?: string;
  cnpj?: string;
  description?: string;
  location_address?: string;
  lat?: number | null;
  long?: number | null;
  is_verified: boolean;
  reference_point?: string;
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
  distance?: number | null;
  areas?: OrganizationAreaDB[];
};

export type ExploreMinistriesInput = {
  lat?: number | null;
  long?: number | null;
  distance?: number | null;
  search?: string | null;
  areaIds?: number[] | null;
  verifiedOnly?: boolean;
  sortMode?: "proximity" | "recent" | "name";
};

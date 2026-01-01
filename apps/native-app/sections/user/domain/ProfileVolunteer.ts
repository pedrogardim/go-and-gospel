import { VolunteerSkill } from "./VolunteerSkill";

export type ProfileVolunteer = {
  user_id: string;
  full_name: string;
  birth_date?: Date | null;
  gender?: string;
  phone?: string;
  city?: string;
  state?: string;
  bio?: string;
  is_verified: boolean;
  photo_url?: string;
  skills?: VolunteerSkill[];
  created_at?: string;
  updated_at?: string;
};



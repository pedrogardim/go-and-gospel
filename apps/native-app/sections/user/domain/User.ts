export type User = {
  id?: string;
  email?: string;
  user_type?: UserType;
};

export enum UserType {
  Volunteer = "volunteer",
  Organization = "organization",
}

// UserProfile type for volunteer profile editing (mapped from ProfileVolunteer)
export type UserProfile = {
  id: number;
  user_id: string;
  name: string;
  description: string;
  is_verified: boolean;
  type: string;
  images: string[];
  interests: number[];
  created_at: string;
  updated_at: string;
};

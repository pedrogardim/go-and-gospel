export type User = {
  id?: string;
  email?: string;
  user_type?: UserType;
};

export enum UserType {
  Volunteer = "volunteer",
  Organization = "organization",
}

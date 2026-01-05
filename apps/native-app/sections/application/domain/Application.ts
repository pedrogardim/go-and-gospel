import { Message } from "@/chat/domain/Message";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { ProfileVolunteer } from "@/user/domain/ProfileVolunteer";
import { ProfileOrganization } from "@/user/domain/ProfileOrganization";

export type Application = {
  id: string;
  opportunity_id: string;
  user_id: string;
  opportunity?: Opportunity;
  profiles_volunteers?: ProfileVolunteer;
  profiles_organizations?: ProfileOrganization;
  status?: ApplicationStatus;
  application_message?: string;
  messages?: Message[];
  applied_at?: string;
  updated_at?: string;
};

export enum ApplicationStatus {
  Pending = "pending",
  Approved = "approved",
  Denied = "denied",
  Completed = "completed",
  Canceled = "canceled",
}



export type Message = {
  id: number;
  text: string;
  user_id: string;
  created_at: Date;
  application_id: string;
  sent?: boolean; // Local only
  pending?: boolean; // Local only
};

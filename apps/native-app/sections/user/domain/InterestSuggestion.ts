export type InterestSuggestionStatus = "pending" | "approved" | "rejected";

export type InterestSuggestion = {
  id: string;
  user_id: string;
  suggested_name: string;
  status: InterestSuggestionStatus;
  admin_notes?: string | null;
  created_at?: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
};

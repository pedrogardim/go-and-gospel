export type Review = {
  id: string;
  application_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string | null;
  created_at: string;
  updated_at?: string;
  author_name?: string;
};

export type ReviewInput = {
  application_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
};

export type ProfileReviews = {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
};

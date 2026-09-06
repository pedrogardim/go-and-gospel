import { SupabaseClient } from "@supabase/supabase-js";
import { ProfileReviews, Review, ReviewInput } from "../domain/Review";

type ReviewRow = Omit<Review, "author_name">;

export class ReviewRepository {
  constructor(private client: SupabaseClient) {}

  getByApplicationAndReviewer = async (
    applicationId: string,
    reviewerId: string
  ): Promise<Review | null> => {
    const { data, error } = await this.client
      .from("reviews")
      .select("*")
      .eq("application_id", applicationId)
      .eq("reviewer_id", reviewerId)
      .maybeSingle();

    if (error) throw error;
    return (data as ReviewRow) || null;
  };

  getForReviewee = async (revieweeId: string): Promise<ProfileReviews> => {
    const { data, error } = await this.client
      .from("reviews")
      .select("*")
      .eq("reviewee_id", revieweeId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) throw error;

    const rows = (data || []) as ReviewRow[];
    const reviewerIds = [...new Set(rows.map((row) => row.reviewer_id))];
    const names = await this.getAuthorNames(reviewerIds);

    const reviews = rows.map((row) => ({
      ...row,
      author_name: names[row.reviewer_id],
    }));

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews === 0
        ? 0
        : reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;

    return { reviews, averageRating, totalReviews };
  };

  upsert = async (input: ReviewInput): Promise<Review> => {
    const { data, error } = await this.client
      .from("reviews")
      .upsert(
        {
          ...input,
          comment: input.comment?.trim() || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "application_id,reviewer_id" }
      )
      .select("*")
      .single();

    if (error) throw error;
    return data as Review;
  };

  private getAuthorNames = async (userIds: string[]): Promise<Record<string, string>> => {
    if (userIds.length === 0) return {};

    const [{ data: volunteers }, { data: organizations }] = await Promise.all([
      this.client.from("profiles_volunteers").select("user_id, full_name").in("user_id", userIds),
      this.client.from("profiles_organizations").select("user_id, org_name").in("user_id", userIds),
    ]);

    const names: Record<string, string> = {};
    volunteers?.forEach((profile: { user_id: string; full_name?: string }) => {
      if (profile.full_name) names[profile.user_id] = profile.full_name;
    });
    organizations?.forEach((profile: { user_id: string; org_name?: string }) => {
      if (profile.org_name) names[profile.user_id] = profile.org_name;
    });
    return names;
  };
}

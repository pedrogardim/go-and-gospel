import { useMutation, useQuery, useQueryClient } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";
import { ReviewInput } from "../domain/Review";

export const useMyReview = (applicationId?: string) => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["review", applicationId, user?.id],
    queryFn: () => repo.review.getByApplicationAndReviewer(applicationId!, user!.id as string),
    enabled: !!repo?.review && !!applicationId && !!user?.id,
  });

  const save = useMutation({
    mutationFn: (input: Omit<ReviewInput, "reviewer_id">) =>
      repo.review.upsert({ ...input, reviewer_id: user!.id as string }),
    onSuccess: () => {
      queryClient.invalidateQueries(["review", applicationId, user?.id]);
      queryClient.invalidateQueries(["profile-reviews"]);
    },
  });

  return {
    review: query.data || null,
    isLoading: query.isLoading,
    save: save.mutateAsync,
    isSaving: save.isLoading,
    error: save.error,
  };
};

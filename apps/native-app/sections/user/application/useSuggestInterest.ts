import { useState } from "react";
import { useMutation } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";

export const useSuggestInterest = () => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const [success, setSuccess] = useState(false);

  const mutation = useMutation(
    async (suggestedName: string) => {
      if (!repo?.interestSuggestion) {
        throw new Error("Interest suggestion repository unavailable");
      }
      if (!user?.id) {
        throw new Error("User must be authenticated to suggest an interest");
      }
      return repo.interestSuggestion.create({
        user_id: user.id,
        suggested_name: suggestedName,
      });
    },
    {
      onSuccess: () => setSuccess(true),
    }
  );

  const resetFeedback = () => {
    setSuccess(false);
    mutation.reset();
  };

  return {
    suggest: mutation.mutateAsync,
    isLoading: mutation.isLoading,
    error: mutation.error,
    success,
    resetFeedback,
  };
};

import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "react-query";

import { queryClient } from "@/interface/queryClient";
import { useApi } from "@/common/context/ApiContext";

export const useOpportunityDelete = () => {
  const id = useLocalSearchParams().id as string;
  const { repo } = useApi();
  const router = useRouter();

  const onSuccess = () => {
    queryClient.invalidateQueries(["listOpportunities", "myOpportunities"]);
    router.push("/opportunities");
  };

  const { mutateAsync: updateOpportunity, isLoading } = useMutation(repo?.opportunity.update, {
    onSuccess,
  });

  const onDelete = async () => {
    updateOpportunity({
      id,
      active: false,
    });
  };

  return { onDelete, isLoading };
};



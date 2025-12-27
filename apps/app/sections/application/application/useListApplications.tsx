import { useQuery } from "react-query";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";

export const useListApplications = () => {
  const { repo } = useApi();
  const { user } = useUserStore();
  return useQuery({
    queryKey: ["applications", user?.id],
    queryFn: async () => {
      if (!repo) return [];
      return repo.application.getForUser(user?.id);
    },
    enabled: !!repo,
  });
};



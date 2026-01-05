import { useQuery } from "react-query";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";

export const useUnreadMessageCounts = (applicationIds: string[]) => {
  const { repo } = useApi();
  const { user } = useUserStore();

  return useQuery({
    queryKey: ["unreadMessageCounts", applicationIds, user?.id],
    queryFn: async () => {
      if (!repo || !user?.id || applicationIds.length === 0) return {};
      return repo.application.getUnreadMessageCounts(applicationIds, user.id);
    },
    enabled: !!repo && !!user?.id && applicationIds.length > 0,
    staleTime: 30000, // 30 seconds
  });
};



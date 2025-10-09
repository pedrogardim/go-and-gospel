import { useQuery } from "react-query";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";

export const useListApplications = () => {
  const { repo } = useApi();
  const { user } = useUserStore();
  return useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => repo?.application.getForUser(user?.id),
  });
};



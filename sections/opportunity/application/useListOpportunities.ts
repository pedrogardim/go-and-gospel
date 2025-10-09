import { useState } from "react";
import { useQuery } from "react-query";

import { useUserStore } from "@/user/store/useUserStore";
import { OpportunityListTypes } from "../domain/OpportunityListType";
import { useApi } from "@/common/context/ApiContext";

export const useListOpportunities = () => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const [mode, setMode] = useState<OpportunityListTypes>("myOpportunities");

  const query = useQuery({
    queryKey: ["listOpportunities", mode],
    queryFn: () => repo?.opportunity.list(mode, user.id as string),
  });

  return { query, mode, setMode };
};



import { useState } from "react";
import { useQuery } from "react-query";

import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { OpportunityListTypes } from "../domain/OpportunityListType";
import { useApi } from "@/common/context/ApiContext";

export const useListOpportunities = (initialMode?: OpportunityListTypes) => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const variant = useUserVariant();
  const [mode, setMode] = useState<OpportunityListTypes>(
    initialMode ?? (variant === "volunteer" ? "applied" : "myOpportunities")
  );

  const query = useQuery({
    queryKey: ["listOpportunities", mode, user?.id],
    queryFn: () => repo?.opportunity.list(mode, user.id as string),
    enabled: !!repo?.opportunity && !!user?.id,
  });

  return { query, mode, setMode };
};



import React from "react";
import { useLocalSearchParams } from "expo-router";

import { useOpportunityDetails } from "@/opportunity/application/useOpportunityDetails";
import { OpportunityDetailsScreen } from "@/opportunity/components/OpportunityDetails";

export default function OpportunityDetailsPage() {
  const id = useLocalSearchParams().id as string;
  const { opportunity, isLoading, userApplication, applications, isOwner } =
    useOpportunityDetails(id);

  if (isLoading || !opportunity) return null;

  return (
    <OpportunityDetailsScreen
      opportunity={opportunity}
      userApplication={userApplication}
      applications={applications}
      isOwner={isOwner}
    />
  );
}

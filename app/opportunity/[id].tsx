import React from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton, Container } from "@/components";
import { useOpportunityDetails } from "@/opportunity/application/useOpportunityDetails";
import { OpportunitySheetTitle } from "@/opportunity/components/OpportunitySheet/partials/OpportunitySheetTitle";
import { OpportunitySheetCarousel } from "@/opportunity/components/OpportunitySheet/partials/OpportunitySheetCarousel";
import { OpportunitySheetInfo } from "@/opportunity/components/OpportunitySheet/partials/OpportunitySheetInfo";
import { OpportunitySheetActions } from "@/opportunity/components/OpportunitySheet/partials/OpportunitySheetActions";
import { useUserStore } from "@/user/store/useUserStore";
import { OpportunityApprovalStatus } from "@/opportunity/components/OpportunityApprovalStatus";

export default function OpportunityDetails() {
  const id = useLocalSearchParams().id as string;
  const { bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useUserStore();
  const { opportunity } = useOpportunityDetails(id);

  if (!opportunity) return null;
  const { org_user_id } = opportunity;

  return (
    <>
      <Container showBack scroll>
        <OpportunitySheetTitle opportunity={opportunity} position={3} />
        <OpportunitySheetCarousel opportunity={opportunity} />
        {org_user_id === user.id && (
          <OpportunityApprovalStatus opportunity={opportunity} className="my-3" />
        )}
        <OpportunitySheetInfo opportunity={opportunity} />
        <OpportunitySheetActions opportunity={opportunity} />
      </Container>
      {org_user_id === user.id && (
        <IconButton
          className="absolute bottom-4 right-4"
          style={[{ marginBottom: bottom }]}
          variant="primary"
          size="medium"
          icon="pencil"
          onPress={() => router.push(`/opportunity/edit/${opportunity.id}`)}
        />
      )}
    </>
  );
}

import React from "react";
import { useRouter } from "expo-router";

import { Container, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Application } from "@/application/domain/Application";
import { useUserStore } from "@/user/store/useUserStore";
import { useDevUserMock } from "@/common/hooks";

import { OpportunitySheetCarousel } from "../OpportunitySheet/partials/OpportunitySheetCarousel";
import { OpportunitySheetInfo } from "../OpportunitySheet/partials/OpportunitySheetInfo";
import { OpportunityDetailsHeader } from "./partials/OpportunityDetailsHeader";
import { OpportunityDetailsInfoCard } from "./partials/OpportunityDetailsInfoCard";
import { OpportunityDetailsVolunteerActions } from "./partials/OpportunityDetailsVolunteerActions";
import { OpportunityDetailsOrgActions } from "./partials/OpportunityDetailsOrgActions";
import { OpportunityDetailsApplicants } from "./partials/OpportunityDetailsApplicants";
import { OpportunityDetailsSocial } from "./partials/OpportunityDetailsSocial";

interface OpportunityDetailsScreenProps {
  opportunity: Opportunity;
  userApplication?: Application | null;
  applications: Application[];
  isOwner: boolean;
}

export const OpportunityDetailsScreen = ({
  opportunity,
  userApplication,
  applications,
  isOwner,
}: OpportunityDetailsScreenProps) => {
  const { user } = useUserStore();
  const router = useRouter();
  const { getIsOwner } = useDevUserMock();
  const isGuest = !user || !user.id;

  // Apply dev mock to isOwner if in development mode
  const effectiveIsOwner = __DEV__ ? getIsOwner(isOwner) : isOwner;

  return (
    <>
      <Container showBack scroll>
        {/* Header Section with Edit Icon */}
        <OpportunityDetailsHeader
          opportunity={opportunity}
          isOwner={effectiveIsOwner}
          onEdit={() => router.push(`/opportunity/edit/${opportunity.id}`)}
        />

        {/* Image Carousel */}
        <OpportunitySheetCarousel opportunity={opportunity} />

        {/* Critical Info Cards - 2x2 Grid */}
        <OpportunityDetailsInfoCard opportunity={opportunity} />

        {/* Description Section - Requirements + About */}
        <OpportunitySheetInfo opportunity={opportunity} />

        {/* Organization Owner View */}
        {effectiveIsOwner && (
          <>
            <OpportunityDetailsOrgActions opportunity={opportunity} applications={applications} />
            <OpportunityDetailsApplicants
              applications={applications}
              opportunityId={opportunity.id}
            />
          </>
        )}

        {/* Volunteer View - Reordered for better UX */}
        {!effectiveIsOwner && (
          <>
            {/* Social Proof Banner - Right after cards */}
            <OpportunityDetailsSocial applications={applications} />

            {/* Primary & Secondary CTAs */}
            <OpportunityDetailsVolunteerActions
              opportunity={opportunity}
              userApplication={userApplication}
            />

            {/* Small text for non-logged users */}
            {isGuest && (
              <Text className="text-center text-xs text-neutral-500 mb-4">
                Faça login para se candidatar
              </Text>
            )}
          </>
        )}

        {/* Additional Details - Only duration and contact */}
        {/* <OpportunityDetailsInfo opportunity={opportunity} /> */}
      </Container>
    </>
  );
};

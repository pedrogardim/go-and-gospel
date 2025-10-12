import React from "react";
import { useRouter } from "expo-router";

import { Container } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Application } from "@/application/domain/Application";
import { useUserStore } from "@/user/store/useUserStore";

import { OpportunitySheetCarousel } from "../OpportunitySheet/partials/OpportunitySheetCarousel";
import { OpportunitySheetInfo } from "../OpportunitySheet/partials/OpportunitySheetInfo";
import OpportunityApprovalStatus from "../OpportunityApprovalStatus";

import {
  OpportunityDetailsHeader,
  OpportunityDetailsInfoCard,
  OpportunityDetailsVolunteerActions,
  OpportunityDetailsOrgActions,
  OpportunityDetailsApplicants,
  OpportunityDetailsGuestOverlay,
  OpportunityDetailsSocial,
} from "./index";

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
  const isGuest = !user || !user.id;

  return (
    <>
      <Container showBack scroll>
        {/* Header Section with Edit Icon */}
        <OpportunityDetailsHeader
          opportunity={opportunity}
          isOwner={isOwner}
          onEdit={() => router.push(`/opportunity/edit/${opportunity.id}`)}
        />

        {/* Image Carousel */}
        <OpportunitySheetCarousel opportunity={opportunity} />

        {/* Critical Info Cards - 2x2 Grid */}
        <OpportunityDetailsInfoCard opportunity={opportunity} />

        {/* Description Section - Requirements + About */}
        <OpportunitySheetInfo opportunity={opportunity} />

        {/* Organization Owner View */}
        {isOwner && (
          <>
            <OpportunityDetailsOrgActions opportunity={opportunity} applications={applications} />
            <OpportunityDetailsApplicants
              applications={applications}
              opportunityId={opportunity.id}
            />
          </>
        )}

        {/* Volunteer View - Reordered for better UX */}
        {!isOwner && (
          <>
            {/* Social Proof Banner - Right after cards */}
            <OpportunityDetailsSocial applications={applications} />

            {/* Primary & Secondary CTAs */}
            <OpportunityDetailsVolunteerActions
              opportunity={opportunity}
              userApplication={userApplication}
            />
          </>
        )}

        {/* Additional Details - Only duration and contact */}
        {/* <OpportunityDetailsInfo opportunity={opportunity} /> */}

        {/* Guest Overlay */}
      </Container>
      {isGuest && <OpportunityDetailsGuestOverlay />}
    </>
  );
};

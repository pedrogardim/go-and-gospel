import React, { useState, useCallback, useMemo } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ExploreOpportunityCardProps } from "./types";
import { VolunteerCard } from "./VolunteerCard";
import { OrganizationCard } from "./OrganizationCard";
import { formatDate, formatDistance } from "./utils";

const ExploreOpportunityCard: React.FC<ExploreOpportunityCardProps> = ({
  opportunity,
  variant,
  matchScore,
  onFavorite,
  onApply,
  isFavorited = false,
  applicantsCount = 0,
  newApplicantsCount = 0,
  onToggleActive,
  userApplication,
  className = "",
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const [favorite, setFavorite] = useState(isFavorited);
  const [showCandidates, setShowCandidates] = useState(false);

  // Memoized formatted values
  const formattedDate = useMemo(
    () => formatDate(opportunity.start_date, t("home.card.dateNotSet", "Date TBD")),
    [opportunity.start_date, t]
  );

  const distance = useMemo(() => formatDistance(opportunity.distance), [opportunity.distance]);

  // Handlers
  const handlePress = useCallback(() => {
    if (variant === "visitor") {
      //   return; // Show signup modal or limit interaction
    }
    router.push(`/opportunity/${opportunity.id}`);
  }, [variant, router, opportunity.id]);

  const handleFavorite = useCallback(
    (e: any) => {
      e.stopPropagation();
      if (variant !== "visitor") {
        setFavorite((prev: boolean) => !prev);
        onFavorite?.(opportunity.id);
      }
    },
    [variant, onFavorite, opportunity.id]
  );

  const handleApply = useCallback(
    (e: any) => {
      e.stopPropagation();
      // Call onApply for both visitor and volunteer variants
      onApply?.(opportunity);
    },
    [onApply, opportunity]
  );

  const handleViewCandidates = useCallback((e: any) => {
    e.stopPropagation();
    setShowCandidates((prev) => !prev);
  }, []);

  const handleEdit = useCallback(
    (e: any) => {
      e.stopPropagation();
      router.push(`/opportunity/edit/${opportunity.id}`);
    },
    [router, opportunity.id]
  );

  const handleToggleActive = useCallback(
    (e: any) => {
      e.stopPropagation();
      onToggleActive?.(opportunity.id, opportunity.active || false);
    },
    [onToggleActive, opportunity.id, opportunity.active]
  );

  // Render appropriate card variant
  if (variant === "visitor" || variant === "volunteer") {
    return (
      <VolunteerCard
        opportunity={opportunity}
        variant={variant}
        distance={distance}
        onPress={handlePress}
        matchScore={matchScore}
        formattedDate={formattedDate}
        isFavorited={favorite}
        onFavorite={handleFavorite}
        onApply={handleApply}
        userApplication={userApplication}
        className={className}
      />
    );
  }

  // Organization variant
  return (
    <OrganizationCard
      opportunity={opportunity}
      formattedDate={formattedDate}
      applicantsCount={applicantsCount}
      newApplicantsCount={newApplicantsCount}
      showCandidates={showCandidates}
      onPress={handlePress}
      onViewCandidates={handleViewCandidates}
      onEdit={handleEdit}
      onToggleActive={handleToggleActive}
      className={className}
    />
  );
};

export default React.memo(ExploreOpportunityCard);

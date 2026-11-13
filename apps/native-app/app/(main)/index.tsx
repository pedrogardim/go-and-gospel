import React, { useState, useCallback, useRef, useMemo } from "react";
import { View, FlatList, RefreshControl, Platform } from "react-native";
import { useRouter } from "expo-router";
import BottomSheet, { BottomSheetModal } from "@gorhom/bottom-sheet";

import { useAuthStore } from "@/auth/store/useAuthStore";
import { useUserStore } from "@/user/store/useUserStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUserVariant } from "@/user/application/useUserVariant";
import { UserType } from "@/user/domain/User";
import { useGeolocation } from "@/home/application/useGeolocation";
import { useExploreOpportunities } from "@/explore/application/useExploreOpportunities";
import { useExploreFilters } from "@/explore/application/useExploreFilters";
import { useHomeMetrics } from "@/home/application/useHomeMetrics";
import { useOpportunityApplicationsCount } from "@/application/application/useOpportunityApplicationsCount";
import { useUserApplicationsMap } from "@/application/application/useUserApplicationsMap";
import { useToggleOpportunityActive } from "@/opportunity/application/useToggleOpportunityActive";
import { useToggleFavorite } from "@/opportunity/application/useToggleFavorite";
import { useUserFavorites } from "@/opportunity/application/useUserFavorites";
import { useModal } from "@/auth/context/modalContext";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";

import HomeHeader from "@/home/components/HomeHeader";
import HomeBanner from "@/home/components/HomeBanner";
import ExploreControlBar from "@/explore/components/ExploreControlBar";
import ExploreSortSheet from "@/explore/components/ExploreSortSheet";
import ExploreFilterSheet from "@/explore/components/ExploreFilterSheet";
import ExploreMap from "@/explore/features/ExploreMap";
import ExploreOpportunityCard from "@/explore/components/ExploreOpportunityCard";
import ExploreFilterChips from "@/explore/components/ExploreFilterChips";
import SkeletonCard from "@/home/components/SkeletonCard";
import EmptyState from "@/common/components/ui/feedback/EmptyState/EmptyState";
import ConversionBottomSheet from "@/home/components/ConversionBottomSheet";
import MinistriesExplore from "@/ministries/components/MinistriesExplore";

import { Opportunity } from "@/opportunity/domain/Opportunity";
import { IconButton, ButtonBar } from "@/common/components";
import { useTranslation } from "react-i18next";

const SCROLL_TRIGGER_CONVERSION = 3;

export default function Index() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuthStore();
  const { user } = useUserStore();
  const { openApplicationModal, openAuthGate } = useModal();
  const { t } = useTranslation();

  // Determine user variant
  const variant = useUserVariant();

  // State
  const [refreshing, setRefreshing] = useState(false);
  const [scrollCount, setScrollCount] = useState(0);
  const [showConversionModal, setShowConversionModal] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [exploreMode, setExploreMode] = useState<"opportunities" | "ministries">(
    "opportunities"
  );

  const bottomSheetRef = useRef<BottomSheet>(null);
  const filterSheetRef = useRef<BottomSheetModal>(null);
  const sortSheetRef = useRef<BottomSheetModal>(null);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  // Filter Hooks
  const { filters, updateFilter, clearFilters, expandFiltersToMaximum, activeFilterCount } =
    useExploreFilters();

  // Hooks
  const { location, loading: locationLoading } = useGeolocation();

  // Determine userType: use variant as fallback if user.user_type is not yet loaded
  const userType = useMemo(() => {
    if (variant === "visitor") return null;
    if (user.user_type) return user.user_type;
    // Fallback: if variant is volunteer/organization but user_type not loaded, infer from variant
    if (variant === "volunteer") return UserType.Volunteer;
    if (variant === "organization") return UserType.Organization;
    return null;
  }, [variant, user.user_type]);

  const { profile: volunteerProfile } = useUserProfile();
  const { profile: orgProfile } = useOrganizationProfile();

  const { opportunities, loading, loadingMore, hasMore, loadMore, refetch } =
    useExploreOpportunities({
      userType,
      location,
      userSkills: variant === "volunteer" ? volunteerProfile.interests : [],
      filters,
      organizationId: variant === "organization" ? user.id : undefined,
    });
  const { metrics, loading: metricsLoading } = useHomeMetrics(
    variant === "organization" ? user.id : undefined
  );

  // Organization-specific hooks
  const opportunityIds = opportunities.map((opp) => opp.id);
  const { data: applicantsCounts } = useOpportunityApplicationsCount(
    variant === "organization" ? opportunityIds : []
  );
  
  // Volunteer-specific hooks: batch fetch user applications for cards
  const { data: userApplicationsMap } = useUserApplicationsMap(
    variant === "volunteer" ? opportunityIds : []
  );
  
  // Volunteer-specific hooks: fetch favorites
  const { isFavorited: checkIsFavorited, favoriteIds } = useUserFavorites();
  
  const toggleActiveMutation = useToggleOpportunityActive();
  const toggleFavoriteMutation = useToggleFavorite();

  // Filter opportunities by favorites if filter is enabled
  const filteredOpportunities = useMemo(() => {
    if (filters?.showFavoritesOnly && variant === "volunteer" && favoriteIds.length > 0) {
      const favoritesSet = new Set(favoriteIds);
      return opportunities.filter((opp) => favoritesSet.has(opp.id));
    }
    return opportunities;
  }, [opportunities, filters?.showFavoritesOnly, variant, favoriteIds]);

  // Handlers
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleScroll = useCallback(() => {
    if (variant === "visitor") {
      const newCount = scrollCount + 1;
      setScrollCount(newCount);

      if (newCount >= SCROLL_TRIGGER_CONVERSION && !showConversionModal) {
        setShowConversionModal(true);
        bottomSheetRef.current?.expand();
      }
    }
  }, [variant, scrollCount, showConversionModal]);

  const handleEndReached = useCallback(() => {
    if (hasMore && !loadingMore && viewMode === "list") {
      loadMore();
    }
  }, [hasMore, loadingMore, loadMore, viewMode]);

  const handleFavorite = useCallback(
    (opportunityId: string) => {
      // Only allow favorites for authenticated volunteers
      if (variant !== "volunteer" || !user?.id) {
        return;
      }

      const currentlyFavorited = checkIsFavorited(opportunityId);
      toggleFavoriteMutation.mutate({
        opportunityId,
        currentFavorited: currentlyFavorited,
      });
    },
    [variant, user?.id, checkIsFavorited, toggleFavoriteMutation]
  );

  const handleApply = useCallback(
    async (opportunity: Opportunity) => {
      // For visitors, show AuthGate modal
      if (variant === "visitor" || !session || !user?.id) {
        openAuthGate("protected-route");
        return;
      }
      // For authenticated volunteers, open application modal
      openApplicationModal(opportunity);
    },
    [variant, session, user?.id, openAuthGate, openApplicationModal]
  );

  const handleOpenFilters = useCallback(() => {
    setFilterSheetOpen(true);
  }, []);

  const handleOpenSort = useCallback(() => {
    setSortSheetOpen(true);
  }, []);

  // Handler for expanding filters to maximum (most inclusive values)
  const handleEmptyAction = useCallback(() => {
    if (variant === "visitor") {
      router.push("/onboarding/auth/login");
    } else if (variant === "volunteer") {
      // Expand all filters to maximum (most inclusive values)
      expandFiltersToMaximum();
    } else {
      router.push("/opportunity/creation");
    }
  }, [variant, router, expandFiltersToMaximum]);

  const handleCloseConversionModal = useCallback(() => {
    setShowConversionModal(false);
    bottomSheetRef.current?.close();
  }, []);

  const handleSignUp = useCallback(() => {
    router.push("/onboarding/auth/signup");
  }, [router]);

  const handleToggleActive = useCallback(
    (opportunityId: string, currentActive: boolean) => {
      toggleActiveMutation.mutate({ opportunityId, currentActive });
    },
    [toggleActiveMutation]
  );

  // Render item
  const renderItem = useCallback(
    ({ item }: { item: Opportunity }) => (
      <ExploreOpportunityCard
        opportunity={item}
        variant={variant}
        matchScore={(item as any).matchScore}
        onFavorite={handleFavorite}
        onApply={handleApply}
        onToggleActive={handleToggleActive}
        isFavorited={variant === "volunteer" ? checkIsFavorited(item.id) : false}
        applicantsCount={applicantsCounts?.[item.id] || 0}
        newApplicantsCount={0}
        userApplication={userApplicationsMap?.[item.id] || null}
      />
    ),
    [variant, handleFavorite, handleApply, handleToggleActive, checkIsFavorited, applicantsCounts, userApplicationsMap]
  );

  // Fixed Header (DNS Layout)
  const renderFixedHeader = useCallback(() => {
    // Gate: Hide controls for visitors or if organization

    if (variant === "organization") return null;
    if (variant === "visitor") return <HomeBanner variant="top" />;

    return (
      <ExploreControlBar
        viewMode={viewMode}
        onToggleView={setViewMode}
        onFilterPress={handleOpenFilters}
        onSortPress={handleOpenSort}
        activeFilterCount={activeFilterCount}
        sortMode={filters.sortMode}
      />
    );
  }, [variant, viewMode, activeFilterCount, filters.sortMode, handleOpenFilters, handleOpenSort]);

  // List footer
  const renderFooter = useCallback(() => {
    // Only show loading skeletons in footer if there are already items in the list
    if (loadingMore && opportunities.length > 0) {
      return (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      );
    }

    if (!hasMore && opportunities.length > 0 && variant === "visitor") {
      return (
        <View className="pb-8">
          <HomeBanner variant="bottom" />
        </View>
      );
    }

    return null;
  }, [loadingMore, hasMore, opportunities.length, variant]);

  // List empty
  const renderEmpty = useCallback(() => {
    // Show skeletons only when loading initial data
    if (loading || locationLoading) {
      return (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      );
    }

    // Only show empty state if not loading and list is actually empty
    if (opportunities.length === 0) {
      // Use "opportunities" type for volunteers when there are no results
      const emptyStateType =
        variant === "volunteer" && opportunities.length === 0 ? "opportunities" : variant;

      return <EmptyState type={emptyStateType} variant={variant} onAction={handleEmptyAction} />;
    }

    return null;
  }, [loading, locationLoading, variant, opportunities.length, handleEmptyAction]);

  const showExploreSegment = variant === "volunteer" || variant === "visitor";

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Safe Area with white background - only on native (web has persistent header in root layout) */}
      {Platform.OS !== "web" && (
        <View className="bg-white" style={{ paddingTop: top }}>
          <HomeHeader
            userName={volunteerProfile.name || user?.email?.split("@")[0]}
            userAvatar={
              variant === "organization"
                ? orgProfile.photo_url
                : volunteerProfile.images?.[0]
            }
            orgName={orgProfile.org_name}
            isVerified={
              variant === "organization"
                ? orgProfile.is_verified
                : volunteerProfile.is_verified
            }
            hasNewMatches={false}
            notificationCount={0}
            showMetrics={variant === "organization"}
            metrics={metrics}
            metricsLoading={metricsLoading}
          />
        </View>
      )}

      {showExploreSegment && (
        <View className="bg-white px-4 py-3 border-b border-neutral-100">
          <ButtonBar
            selected={exploreMode}
            options={[
              {
                label: t("explore.modes.opportunities", "Oportunidades"),
                value: "opportunities",
                icon: "briefcase-outline",
              },
              {
                label: t("explore.modes.ministries", "Ministérios"),
                value: "ministries",
                icon: "office-building-outline",
              },
            ]}
            onPress={(value) =>
              setExploreMode(value as "opportunities" | "ministries")
            }
            segmented={true}
          />
        </View>
      )}

      {showExploreSegment && exploreMode === "ministries" ? (
        <MinistriesExplore embedded />
      ) : (
        <>
          {/* Fixed Toggle & Filters (DNS) */}
          {renderFixedHeader()}

          {/* Feed Content */}
          <View nativeID="explore-feed" className="flex-1">
            {viewMode === "list" ? (
              <FlatList
                data={filteredOpportunities}
                className="max-w-screen-md mx-auto w-full"
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={renderEmpty}
                ListFooterComponent={renderFooter}
                contentContainerStyle={{
                  paddingBottom: bottom + 8 + 72,
                  paddingHorizontal: 8,
                  paddingTop: 16, // Top padding for list content elements
                }}
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                onEndReached={handleEndReached}
                onEndReachedThreshold={0.8}
                onScroll={handleScroll}
                scrollEventThrottle={400}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                }
              />
            ) : (
              <View className="flex-1 relative">
                <ExploreMap
                  opportunities={filteredOpportunities}
                  userLocation={location}
                  onSelectOpportunity={(opp) => router.push(`/opportunity/${opp.id}`)}
                  variant={variant}
                />
              </View>
            )}
          </View>

          {/* Modals & Sheets */}
          <ExploreFilterSheet
            bottomSheetRef={filterSheetRef}
            filters={filters}
            userLocation={location ? "Curitiba" : null}
            open={filterSheetOpen}
            onApply={(newFilters) => {
              Object.entries(newFilters).forEach(([key, value]) => {
                updateFilter(key as keyof typeof filters, value);
              });
              setFilterSheetOpen(false);
            }}
            onClose={() => setFilterSheetOpen(false)}
          />

          <ExploreSortSheet
            bottomSheetRef={sortSheetRef}
            currentSort={filters.sortMode}
            open={sortSheetOpen}
            onSelectSort={(sort) => {
              updateFilter("sortMode", sort);
              setSortSheetOpen(false);
            }}
            onClose={() => setSortSheetOpen(false)}
          />

          {variant === "visitor" && (
            <ConversionBottomSheet
              ref={bottomSheetRef}
              onSignUp={handleSignUp}
              onClose={handleCloseConversionModal}
            />
          )}

          {variant === "organization" && (
            <IconButton
              className="absolute right-4"
              style={{
                bottom: bottom + 32,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                elevation: 5,
              }}
              variant="primary"
              size="medium"
              icon="plus"
              onPress={() => router.push("/opportunity/creation")}
            />
          )}
        </>
      )}
    </View>
  );
}

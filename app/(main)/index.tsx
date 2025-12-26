import React, { useState, useCallback, useRef } from "react";
import { View, FlatList, RefreshControl, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import BottomSheet from "@gorhom/bottom-sheet";

import { useAuthStore } from "@/auth/store/useAuthStore";
import { useUserStore } from "@/user/store/useUserStore";
import { UserType } from "@/user/domain/User";
import { useGeolocation } from "@/home/application/useGeolocation";
import { useHomeOpportunities } from "@/home/application/useHomeOpportunities";
import { useHomeMetrics } from "@/home/application/useHomeMetrics";
import { useOpportunityApplicationsCount } from "@/application/application/useOpportunityApplicationsCount";
import { useToggleOpportunityActive } from "@/opportunity/application/useToggleOpportunityActive";

import HomeHeader from "@/home/components/HomeHeader";
import HomeBanner from "@/home/components/HomeBanner";
import OpportunityFeedCard from "@/home/components/OpportunityFeedCard";
import MetricsGrid from "@/home/components/MetricsGrid";
import FilterChips from "@/home/components/FilterChips";
import SkeletonCard from "@/home/components/SkeletonCard";
import EmptyState from "@/home/components/EmptyState";
import ConversionBottomSheet from "@/home/components/ConversionBottomSheet";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { IconButton } from "@/common/components";

const SCROLL_TRIGGER_CONVERSION = 3;

export default function Index() {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuthStore();
  const { user } = useUserStore();

  //   Determine user variant
  const variant: "visitor" | "volunteer" | "organization" = !user?.id
    ? "visitor"
    : user.user_type === UserType.Organization
    ? "organization"
    : "volunteer";

  // State
  const [refreshing, setRefreshing] = useState(false);
  const [scrollCount, setScrollCount] = useState(0);
  const [showConversionModal, setShowConversionModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("upcoming");

  const bottomSheetRef = useRef<BottomSheet>(null);

  // Hooks
  const { location, loading: locationLoading } = useGeolocation();
  const { opportunities, loading, loadingMore, hasMore, loadMore } = useHomeOpportunities({
    userType: variant === "visitor" ? null : user.user_type || null,
    location,
    userSkills: [], // TODO: Get from user profile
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
  const toggleActiveMutation = useToggleOpportunityActive();

  // Handlers
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Reload would be handled by re-fetching in useHomeOpportunities
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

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
    if (hasMore && !loadingMore) {
      loadMore();
    }
  }, [hasMore, loadingMore, loadMore]);

  const handleFavorite = useCallback((opportunityId: string) => {
    console.log("Toggle favorite:", opportunityId);
    // TODO: Implement favorite logic
  }, []);

  const handleApply = useCallback(
    (opportunityId: string) => {
      router.push(`/opportunity/${opportunityId}`);
    },
    [router]
  );

  const handleEmptyAction = useCallback(() => {
    if (variant === "visitor") {
      router.push("/onboarding/auth/signup");
    } else if (variant === "volunteer") {
      router.push("/profile/edit");
    } else {
      router.push("/opportunity/creation");
    }
  }, [variant, router]);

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
      <OpportunityFeedCard
        opportunity={item}
        variant={variant}
        matchScore={(item as any).matchScore}
        onFavorite={handleFavorite}
        onApply={handleApply}
        onToggleActive={handleToggleActive}
        applicantsCount={applicantsCounts?.[item.id] || 0}
        newApplicantsCount={0}
      />
    ),
    [variant, handleFavorite, handleApply, handleToggleActive, applicantsCounts]
  );

  // List header
  const renderHeader = useCallback(() => {
    return (
      <>
        {variant === "visitor" && <HomeBanner variant="top" />}
        {variant === "volunteer" && (
          <FilterChips
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
            userCity="Curitiba" // TODO: Get from user profile
          />
        )}
      </>
    );
  }, [variant, metrics, metricsLoading, selectedFilter]);

  // List footer
  const renderFooter = useCallback(() => {
    if (loadingMore) {
      return (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      );
    }

    if (!hasMore && opportunities.length > 0 && variant === "visitor") {
      return <HomeBanner variant="bottom" />;
    }

    return null;
  }, [loadingMore, hasMore, opportunities.length, variant]);

  // List empty
  const renderEmpty = useCallback(() => {
    if (loading || locationLoading) {
      return (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      );
    }

    return <EmptyState type={variant} onAction={handleEmptyAction} />;
  }, [loading, locationLoading, variant, handleEmptyAction]);

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Safe Area with white background */}
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          variant={variant}
          userName={variant === "volunteer" ? "Volunteer" : undefined} // TODO: Get from profile
          userAvatar={undefined} // TODO: Get from profile
          orgName={variant === "organization" ? "Organization" : undefined} // TODO: Get from profile
          isVerified={false}
          hasNewMatches={false}
          notificationCount={0}
          showMetrics={true}
          metrics={metrics}
          metricsLoading={metricsLoading}
        />
      </View>

      {/* Feed */}
      {renderHeader()}
      <FlatList
        data={opportunities}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        // ListHeaderComponent={}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={{
          paddingBottom: bottom + 8 + 72,
          paddingHorizontal: 8,
          paddingTop: 16,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.8}
        onScroll={handleScroll}
        scrollEventThrottle={400}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      />

      {/* Conversion Modal for Visitors */}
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
            bottom: bottom + 132,
            //shadow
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
    </View>
  );
}

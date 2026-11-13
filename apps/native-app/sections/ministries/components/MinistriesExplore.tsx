import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, FlatList, RefreshControl, Platform } from "react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { Input } from "@/common/components";
import EmptyState from "@/common/components/ui/feedback/EmptyState/EmptyState";
import ExploreControlBar from "@/explore/components/ExploreControlBar";
import SkeletonCard from "@/home/components/SkeletonCard";
import HomeHeader from "@/home/components/HomeHeader";
import { useGeolocation } from "@/home/application/useGeolocation";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";
import { useUserStore } from "@/user/store/useUserStore";
import { useExploreMinistries } from "@/ministries/application/useExploreMinistries";
import { useMinistryFilters } from "@/ministries/application/useMinistryFilters";
import { ExploreMinistry } from "@/ministries/domain/ExploreMinistry";
import MinistryCard from "@/ministries/components/MinistryCard";
import MinistryMap from "@/ministries/components/MinistryMap";
import MinistryFilterSheet from "@/ministries/components/MinistryFilterSheet";
import MinistrySortSheet from "@/ministries/components/MinistrySortSheet";
import MinistryFilterChips from "@/ministries/components/MinistryFilterChips";

interface MinistriesExploreProps {
  /** When true, render HomeHeader (org tab). When embedded in Explore, keep false. */
  showHeader?: boolean;
  /** Hide the outer safe-area padding when embedded under another header */
  embedded?: boolean;
}

const MinistriesExplore: React.FC<MinistriesExploreProps> = ({
  showHeader = false,
  embedded = false,
}) => {
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const variant = useUserVariant();
  const { user } = useUserStore();
  const { profile: volunteerProfile } = useUserProfile();
  const { profile: orgProfile } = useOrganizationProfile();
  const { location, loading: locationLoading } = useGeolocation();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [refreshing, setRefreshing] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const filterSheetRef = useRef<BottomSheetModal>(null);
  const sortSheetRef = useRef<BottomSheetModal>(null);

  const {
    filters,
    updateFilter,
    setAllFilters,
    expandFiltersToMaximum,
    activeFilterCount,
  } = useMinistryFilters();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { ministries, loading, loadingMore, hasMore, loadMore, refetch } = useExploreMinistries({
    location,
    filters,
    search: debouncedSearch,
    isVisitor: variant === "visitor",
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleEndReached = useCallback(() => {
    if (hasMore && !loadingMore && viewMode === "list") {
      loadMore();
    }
  }, [hasMore, loadingMore, loadMore, viewMode]);

  const handleEmptyAction = useCallback(() => {
    expandFiltersToMaximum();
    setSearch("");
  }, [expandFiltersToMaximum]);

  const renderItem = useCallback(
    ({ item }: { item: ExploreMinistry }) => <MinistryCard ministry={item} />,
    []
  );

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

    return (
      <EmptyState type="ministries" variant={variant} onAction={handleEmptyAction} />
    );
  }, [loading, locationLoading, variant, handleEmptyAction]);

  const renderFooter = useCallback(() => {
    if (loadingMore && ministries.length > 0) {
      return (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      );
    }
    return null;
  }, [loadingMore, ministries.length]);

  return (
    <View className="flex-1 bg-neutral-200">
      {showHeader && Platform.OS !== "web" && (
        <View className="bg-white" style={{ paddingTop: embedded ? 0 : top }}>
          <HomeHeader
            title={t("screen.ministries", "Ministérios")}
            userName={volunteerProfile.name || user?.email?.split("@")[0]}
            userAvatar={
              variant === "organization" ? orgProfile.photo_url : volunteerProfile.images?.[0]
            }
            orgName={orgProfile.org_name}
            isVerified={
              variant === "organization"
                ? orgProfile.is_verified
                : volunteerProfile.is_verified
            }
            hasNewMatches={false}
            notificationCount={0}
            showMetrics={false}
          />
        </View>
      )}

      <View className="bg-white px-4 py-3 border-b border-neutral-100">
        <Input
          icon="magnify"
          value={search}
          onChange={(text) => setSearch(String(text))}
          placeholder={t("ministries.search.placeholder", "Buscar ministérios…")}
        />
      </View>

      <ExploreControlBar
        viewMode={viewMode}
        onToggleView={setViewMode}
        onFilterPress={() => setFilterSheetOpen(true)}
        onSortPress={() => setSortSheetOpen(true)}
        activeFilterCount={activeFilterCount}
        sortMode={filters.sortMode === "name" ? "recent" : filters.sortMode}
      />

      <MinistryFilterChips
        filters={filters}
        onOpenFilters={() => setFilterSheetOpen(true)}
        onRemoveDistance={() => updateFilter("maxDistance", 50)}
        onRemoveVerified={() => updateFilter("verifiedOnly", false)}
        onRemoveArea={(areaId) =>
          updateFilter(
            "areaIds",
            filters.areaIds.filter((id) => id !== areaId)
          )
        }
      />

      <View className="flex-1">
        {viewMode === "list" ? (
          <FlatList
            data={ministries}
            className="max-w-screen-md mx-auto w-full"
            renderItem={renderItem}
            keyExtractor={(item) => item.user_id}
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
            contentContainerStyle={{
              paddingBottom: bottom + 8 + 72,
              paddingHorizontal: 8,
              paddingTop: 16,
              flexGrow: 1,
            }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.8}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
          />
        ) : (
          <MinistryMap ministries={ministries} userLocation={location} />
        )}
      </View>

      <MinistryFilterSheet
        bottomSheetRef={filterSheetRef}
        filters={filters}
        open={filterSheetOpen}
        onApply={(next) => {
          setAllFilters(next);
          setFilterSheetOpen(false);
        }}
        onClose={() => setFilterSheetOpen(false)}
      />

      <MinistrySortSheet
        bottomSheetRef={sortSheetRef}
        currentSort={filters.sortMode}
        open={sortSheetOpen}
        onSelectSort={(sort) => {
          updateFilter("sortMode", sort);
          setSortSheetOpen(false);
        }}
        onClose={() => setSortSheetOpen(false)}
      />
    </View>
  );
};

export default MinistriesExplore;

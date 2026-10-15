import React, { useState, useMemo, useEffect } from "react";
import { View, ScrollView, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import clsx from "clsx";
import dayjs from "dayjs";

import { Text, IconButton, ButtonBar, Button } from "@/components";
import { UserPhoto } from "@/components/ui/structure/UserPhoto";
import { Chat } from "@/chat/components/Chat";
import { useUserStore } from "@/user/store/useUserStore";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useManageApplication } from "@/application/application/useManageApplication";
import { formatRelativeTime } from "@/common/utils/date";
import { ApplicationStepper } from "./ApplicationStepper";
import { useMyReview } from "@/reviews/application/useMyReview";

type DetailTab = "details" | "chat";

export const ApplicationDetail = ({ application }: { application: Application }) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const { top } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [selectedTab, setSelectedTab] = useState<DetailTab>("details");

  // Support query param to open directly in chat tab
  useEffect(() => {
    if (params.tab === "chat") {
      setSelectedTab("chat");
    }
  }, [params.tab]);

  const { id, opportunity, profiles_volunteers, user_id, status, applied_at } = application;

  const isVolunteer = user.id === user_id;
  const volunteerProfile = profiles_volunteers;
  const orgProfile = opportunity?.profiles_organizations;

  const data = {
    image: isVolunteer ? orgProfile?.photo_url : volunteerProfile?.photo_url,
    user: isVolunteer ? orgProfile?.org_name : volunteerProfile?.full_name,
    title: opportunity?.title,
  };

  const openAlert = async (
    message: string,
    text?: string,
    onConfirm?: () => void | Promise<void>
  ) => {
    Alert.alert(message, text, [
      { text: t("action.cancel"), style: "cancel" },
      { text: t("action.next"), onPress: onConfirm },
    ]);
  };

  const { onApplicationManage } = useManageApplication({
    applicationId: id,
    t,
    openAlert,
  });
  const { review: myReview } = useMyReview(
    status === ApplicationStatus.Completed ? id : undefined
  );

  const canManage = !isVolunteer && status === ApplicationStatus.Pending;

  // Get next steps text
  const nextStepsText = useMemo(() => {
    if (status === ApplicationStatus.Pending) {
      return t("applications.detail.nextStepsPending");
    } else if (status === ApplicationStatus.Approved) {
      return t("applications.detail.nextStepsApproved");
    } else if (status === ApplicationStatus.Completed) {
      return t("applications.detail.nextStepsCompleted");
    }
    return null;
  }, [status, t]);

  // Date/time display
  const dateTimeDisplay = useMemo(() => {
    if (!opportunity?.start_date) return null;
    const date = dayjs(opportunity.start_date);
    const period = opportunity.period
      ? t(`opportunity.details.period.${opportunity.period}`)
      : null;
    return period ? `${date.format("DD/MM/YYYY")} - ${period}` : date.format("DD/MM/YYYY");
  }, [opportunity?.start_date, opportunity?.period, t]);

  // Location display
  const locationDisplay = useMemo(() => {
    if (!opportunity?.location_address) return null;
    if (status === ApplicationStatus.Approved || status === ApplicationStatus.Completed) {
      return opportunity.location_address;
    }
    // For pending, show general location (city)
    const parts = opportunity.location_address.split(",");
    return parts.length > 1 ? parts[0].trim() : opportunity.location_address;
  }, [opportunity?.location_address, status]);

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Safe Area with white background */}
      <View className="bg-white" style={{ paddingTop: top }}>
        {/* Header */}
        <View className="flex-row items-center px-5 pb-4 border-b border-neutral-200">
          <IconButton
            icon="chevron-left"
            onPress={router.back}
            size="medium"
            className="p-0 mr-3"
          />
          <UserPhoto
            source={{ uri: data.image }}
            className="h-10 w-10 mr-3"
            onPress={() =>
              router.push(
                `/profile/${
                  isVolunteer ? orgProfile?.user_id || opportunity?.org_user_id : user_id
                }`
              )
            }
          />
          <View className="flex-1">
            <Text className="font-semibold text-base text-neutral-900" numberOfLines={1}>
              {data.user}
            </Text>
            <Text className="text-neutral-500 text-sm mt-0.5" numberOfLines={1}>
              {data.title}
            </Text>
          </View>
          {canManage && (
            <View className="flex-row ml-2">
              <IconButton
                icon="close"
                className="text-red-400"
                testID="application-deny"
                onPress={onApplicationManage(ApplicationStatus.Denied)}
              />
              <IconButton
                icon="check"
                className="text-green-400 ml-2"
                testID="application-approve"
                onPress={onApplicationManage(ApplicationStatus.Approved)}
              />
            </View>
          )}
        </View>
      </View>

      {/* Timeline Stepper */}
      <View className="bg-white px-5 py-3 border-b border-neutral-200">
        <ApplicationStepper status={status} showAllLabels={true} />
      </View>

      {/* Tabs */}
      <View className="bg-white px-5 py-2 border-b border-neutral-200">
        <ButtonBar
          selected={selectedTab}
          options={[
            {
              label: t("applications.detailTabs.details"),
              value: "details",
              icon: "information-outline",
            },
            {
              label: t("applications.detailTabs.chat"),
              value: "chat",
              icon: "message-outline",
              testID: "application-chat-tab",
            },
          ]}
          onPress={(value) => setSelectedTab(value as DetailTab)}
          segmented={true}
        />
      </View>

      {/* Tab Content */}
      <View className="flex-1 bg-neutral-100">
        {selectedTab === "details" ? (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Quick Summary */}
            <View className="bg-white rounded-lg p-4 mb-4">
              <Text className="font-bold text-base mb-3">
                {t("applications.detail.quickSummary")}
              </Text>
              {dateTimeDisplay && (
                <View className="mb-2">
                  <Text className="text-neutral-600 text-sm">{dateTimeDisplay}</Text>
                </View>
              )}
              {locationDisplay && (
                <View className="mb-2">
                  <Text className="text-neutral-600 text-sm">{locationDisplay}</Text>
                </View>
              )}
              {opportunity?.duration && (
                <View>
                  <Text className="text-neutral-600 text-sm">
                    {t("opportunity.details.duration", { hours: opportunity.duration })}
                  </Text>
                </View>
              )}
            </View>

            {/* Requirements */}
            {opportunity?.requirements && opportunity.requirements.length > 0 && (
              <View className="bg-white rounded-lg p-4 mb-4">
                <Text className="font-bold text-base mb-3">
                  {t("applications.detail.requirements")}
                </Text>
                <Text className="text-neutral-600 text-sm">
                  {t("applications.detail.requirementsPlaceholder")}
                </Text>
              </View>
            )}

            {/* Next Steps */}
            {nextStepsText && (
              <View className="bg-white rounded-lg p-4 mb-4">
                <Text className="font-bold text-base mb-3">
                  {t("applications.detail.nextSteps")}
                </Text>
                <Text className="text-neutral-600 text-sm">{nextStepsText}</Text>
              </View>
            )}

            {/* Actions */}
            <View className="bg-white rounded-lg p-4">
              <Text className="font-bold text-base mb-3">{t("applications.detail.actions")}</Text>
              {status === ApplicationStatus.Pending && isVolunteer && (
                <Button
                  label={t("applications.detail.cancelApplication")}
                  variant="danger"
                  testID="application-cancel"
                  onPress={() => onApplicationManage(ApplicationStatus.Canceled)()}
                />
              )}
              {status === ApplicationStatus.Approved && (
                <Button
                  label={t("applications.detail.markCompleted")}
                  variant="primary"
                  testID="application-complete"
                  onPress={() => onApplicationManage(ApplicationStatus.Completed)()}
                />
              )}
              {status === ApplicationStatus.Completed && (
                <Button
                  label={
                    myReview
                      ? t("applications.detail.viewEvaluation")
                      : t("applications.detail.evaluate")
                  }
                  variant="secondary"
                  testID="application-evaluate"
                  onPress={() => router.push(`/applications/${id}/evaluate` as any)}
                />
              )}
            </View>
          </ScrollView>
        ) : (
          <View className="flex-1">
            <Chat
              channelId={id}
              receiverId={
                isVolunteer
                  ? opportunity?.org_user_id || orgProfile?.user_id || ""
                  : user_id
              }
            />
          </View>
        )}
      </View>
    </View>
  );
};

import { Alert, Pressable, View } from "react-native";
import clsx from "clsx";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { UserPhoto } from "@/components/ui/structure/UserPhoto";
import { IconButton, Text } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useManageApplication } from "@/application/application/useManageApplication";
import { useApplicationActions } from "@/application/application/useApplicationActions";
import { formatRelativeTime } from "@/common/utils/date";
import dayjs from "dayjs";

export const ApplicationListItem = ({
  application,
  index,
  unreadCount = 0,
}: {
  application: Application;
  index: number;
  unreadCount?: number;
}) => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { user } = useUserStore();
  const {
    id,
    opportunity,
    profiles_volunteers,
    user_id,
    status,
    messages,
    updated_at,
    applied_at,
  } = application;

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

  const { onApplicationManage } = useManageApplication({ applicationId: id, t, openAlert });
  const { open: openActions } = useApplicationActions(id);

  // Determine if current user is the volunteer or the organization
  const isVolunteer = user.id === user_id;
  const volunteerProfile = profiles_volunteers;
  const orgProfile = opportunity?.profiles_organizations;

  // Get status label for timeline-style display: "Enviada", "Pendente", "Aprovada"
  const getStatusLabel = (appStatus?: ApplicationStatus): string => {
    switch (appStatus) {
      case ApplicationStatus.Approved:
      case ApplicationStatus.Completed:
        return t("applications.timeline.approved");
      case ApplicationStatus.Pending:
        return t("applications.status.pending"); // "Pendente" to match badge
      case ApplicationStatus.Denied:
      case ApplicationStatus.Canceled:
      default:
        // For denied/canceled, show "Enviada" (it was sent but not approved)
        return t("applications.timeline.sent");
    }
  };

  const statusLabel = useMemo(() => getStatusLabel(status), [status, t]);

  // Get location (city/neighborhood)
  const location = useMemo(() => {
    if (!opportunity?.location_address) return null;
    const parts = opportunity.location_address.split(",");
    return parts.length > 1 ? parts[0].trim() : opportunity.location_address;
  }, [opportunity?.location_address]);

  // Get date/period display
  const dateDisplay = useMemo(() => {
    if (!opportunity?.start_date) return null;
    const date = dayjs(opportunity.start_date);
    const period = opportunity.period
      ? t(`opportunity.details.period.${opportunity.period}`)
      : null;
    return period ? `${date.format("DD/MM")} - ${period}` : date.format("DD/MM/YYYY");
  }, [opportunity?.start_date, opportunity?.period, t]);

  // Get last message preview
  const lastMessage = useMemo(() => {
    if (messages && messages.length > 0) {
      const firstMessage = messages[0];
      const content = firstMessage.content;
      if (content) {
        return content.length > 50 ? `${content.substring(0, 50)}...` : content;
      }
    }
    return null;
  }, [messages]);

  // Relative time - only show if updated recently (last 48h) or if there's a message
  const shouldShowRelativeTime = useMemo(() => {
    const timeToUse = updated_at || applied_at;
    if (!timeToUse) return false;
    const timeDiff = dayjs().diff(dayjs(timeToUse), "hour");
    // Show if updated in last 48h or if there's a message
    return timeDiff < 48 || !!lastMessage;
  }, [updated_at, applied_at, lastMessage]);

  const relativeTime = useMemo(() => {
    if (!shouldShowRelativeTime) return null;
    const timeToUse = updated_at || applied_at;
    if (!timeToUse) return null;
    return formatRelativeTime(timeToUse, i18n.language);
  }, [updated_at, applied_at, i18n.language, shouldShowRelativeTime]);

  // Only volunteers see pending status, organizations can manage
  const canManage = !isVolunteer && status === ApplicationStatus.Pending;
  const canRestore = !isVolunteer && status === ApplicationStatus.Denied;

  // Navigation handlers
  const navigateToApplicationDetail = () => {
    router.push(`/applications/${id}`);
  };

  const navigateToApplicationChat = (e: any) => {
    e?.stopPropagation();
    router.push(`/applications/${id}?tab=chat` as any);
  };

  // For volunteer view
  if (isVolunteer) {
    const accessibilityLabel = `${t("screen.applications")}: ${opportunity?.title} em ${
      orgProfile?.org_name
    }. Abrir detalhes.`;
    const chatAccessibilityLabel = `${t("applications.card.openChat")} ${t(
      "screen.applications"
    )}: ${opportunity?.title}`;

    return (
      <Pressable
        onPress={navigateToApplicationDetail}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className={clsx("bg-white border-b border-neutral-200", index === 0 && "border-t")}
      >
        <View className="px-4 py-3">
          {/* Line 1: Opportunity title + org photo */}
          <View className="flex-row items-center mb-1.5">
            <Text
              className="font-bold text-base flex-1 mr-2"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {opportunity?.title}
            </Text>
            <Pressable
              onPress={(e: any) => {
                e?.stopPropagation();
                router.push(`/profile/${orgProfile?.user_id}`);
              }}
            >
              <UserPhoto source={{ uri: orgProfile?.photo_url }} className="h-8 w-8" />
            </Pressable>
          </View>

          {/* Line 2: Organization name + meta (location or date) */}
          <View className="flex-row items-center mb-2">
            <Text className="text-neutral-600 text-sm mr-1" numberOfLines={1}>
              {orgProfile?.org_name}
            </Text>
            {(location || dateDisplay) && (
              <>
                <Text className="text-neutral-400 text-sm"> • </Text>
                <Text className="text-neutral-400 text-sm" numberOfLines={1}>
                  {location || dateDisplay}
                </Text>
              </>
            )}
          </View>

          {/* Line 3: Status + message preview + chat button */}
          <View className="flex-row items-center justify-between">
            <View className="flex-1 mr-2">
              <View className="flex-row items-center mb-1">
                <Text className="text-xs text-neutral-600 font-medium mr-2">{statusLabel}</Text>
                {relativeTime && (
                  <Text className="text-neutral-400 text-xs">
                    {t("applications.card.updatedAgo", { time: relativeTime })}
                  </Text>
                )}
              </View>
              {lastMessage && (
                <View className="flex-row items-center">
                  <Text className="text-neutral-600 text-sm flex-1" numberOfLines={1}>
                    {lastMessage}
                  </Text>
                  {unreadCount > 0 && <View className="bg-red-500 rounded-full w-2 h-2 ml-2" />}
                </View>
              )}
            </View>
            <Pressable
              testID="application-list-chat"
              onPress={navigateToApplicationChat}
              accessibilityRole="button"
              accessibilityLabel={chatAccessibilityLabel}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="ml-2"
            >
              <View className="bg-primary rounded-full p-2">
                <MaterialCommunityIcons name="message-outline" size={18} color="#FFFFFF" />
              </View>
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  }

  // For organization view
  const accessibilityLabel = `${t("screen.applications")}: ${volunteerProfile?.full_name} - ${
    opportunity?.title
  }. Abrir detalhes.`;

  return (
    <Pressable
      onPress={navigateToApplicationDetail}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={clsx("bg-white border-b border-neutral-300", index === 0 && "border-t")}
    >
      <View className="px-4 py-3 flex-row items-center">
        <Pressable
          testID="application-list-profile"
          onPress={(e: any) => {
            e?.stopPropagation();
            router.push(`/profile/${user_id}`);
          }}
        >
          <UserPhoto
            source={{ uri: volunteerProfile?.photo_url }}
            className={clsx("h-12 w-12 mr-3", status === ApplicationStatus.Denied && "opacity-50")}
          />
        </Pressable>
        <View className={clsx("flex-1", status === ApplicationStatus.Denied && "opacity-50")}>
          <Text className="font-bold text-base">{volunteerProfile?.full_name}</Text>
          <Text className="text-neutral-400 text-sm mb-1">{opportunity?.title}</Text>
          <View className="flex-row items-center">
            <Text className="text-xs text-neutral-600 font-medium mr-2">{statusLabel}</Text>
            {applied_at && (
              <Text className="text-neutral-400 text-xs">
                {t("applications.card.appliedOn", {
                  date: dayjs(applied_at).format("DD/MM/YYYY"),
                })}
              </Text>
            )}
          </View>
          {unreadCount > 0 && (
            <View className="absolute top-0 right-0 bg-red-500 rounded-full w-3 h-3" />
          )}
        </View>
        {canManage && (
          <>
            <IconButton
              icon="close"
              testID="application-list-deny"
              className="text-red-400 ml-auto"
              onPress={() => onApplicationManage(ApplicationStatus.Denied)()}
            />
            <IconButton
              icon="check"
              testID="application-list-approve"
              className="text-green-400 ml-2"
              onPress={() => onApplicationManage(ApplicationStatus.Approved)()}
            />
          </>
        )}
        {canRestore && (
          <IconButton
            icon="undo"
            testID="application-list-restore"
            className="text-yellow-400 ml-auto"
            onPress={() => onApplicationManage(ApplicationStatus.Pending)()}
          />
        )}
        <Pressable
          testID="application-list-chat"
          onPress={(e: any) => {
            e?.stopPropagation();
            router.push(`/applications/${id}?tab=chat` as any);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${t("applications.card.openChat")} ${t("screen.applications")}: ${
            volunteerProfile?.full_name
          }`}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="ml-2"
        >
          <View className="bg-primary rounded-full p-2">
            <MaterialCommunityIcons name="message-outline" size={18} color="#FFFFFF" />
          </View>
        </Pressable>
        <IconButton icon="dots-vertical" onPress={() => openActions()} className="ml-2" />
      </View>
    </Pressable>
  );
};

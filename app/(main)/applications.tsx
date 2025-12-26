import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Container, Text, Input } from "@/components";
import { ApplicationList } from "@/application/components/ApplicationList";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { UserType } from "@/user/domain/User";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useHomeMetrics } from "@/home/application/useHomeMetrics";

export default function Applications() {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const { user } = useUserStore();
  const [search, setSearch] = useState("");

  const variant: "visitor" | "volunteer" | "organization" = !user?.id
    ? "visitor"
    : user.user_type === UserType.Organization
    ? "organization"
    : "volunteer";

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Brand Header */}
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          variant={variant}
          userName={user?.email?.split("@")[0]}
          notificationCount={0}
          title={t("screen.applications")}
        />
      </View>

      {/* Page Header with Search */}
      <View className="bg-white px-5 py-2 z-10">
        <Input
          placeholder={t("action.search")}
          value={search}
          onChange={(val) => setSearch(val as string)}
          icon="magnify"
        />
      </View>

      {/* Body */}
      <View className="flex-1">
        <ApplicationList search={search} />
      </View>
    </View>
  );
}



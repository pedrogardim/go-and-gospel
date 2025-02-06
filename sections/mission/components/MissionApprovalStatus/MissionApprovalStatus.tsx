import React from "react";
import { View } from "react-native";

import { Icon, Text } from "@/components";
import { Mission } from "@/mission/domain/Mission";
import { useTranslation } from "react-i18next";

export interface MissionApprovalStatusProps {
  mission?: Mission;
  style?: object;
  className?: string;
}

const MissionApprovalStatus: React.FC<MissionApprovalStatusProps> = ({ mission, style }) => {
  const { t } = useTranslation();
  if (!mission?.id) return null;

  const { approved } = mission;

  return (
    <View className="mx-auto flex-row items-center space-x-2" style={style}>
      {approved ? (
        <>
          <Icon name="check-circle-outline" className="text-lime-500" />
          <Text className="text-lime-600">{t("mission.status.approved")}</Text>
        </>
      ) : (
        <>
          <Icon name="clock-outline" className="text-yellow-500" />
          <Text className="text-yellow-600">{t("mission.status.pending")}</Text>
        </>
      )}
    </View>
  );
};
export default MissionApprovalStatus;

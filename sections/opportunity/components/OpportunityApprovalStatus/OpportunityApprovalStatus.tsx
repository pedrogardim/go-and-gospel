import React from "react";
import { View } from "react-native";

import { Icon, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useTranslation } from "react-i18next";

export interface OpportunityApprovalStatusProps {
  opportunity?: Opportunity;
  style?: object;
  className?: string;
}

const OpportunityApprovalStatus: React.FC<OpportunityApprovalStatusProps> = ({
  opportunity,
  style,
}) => {
  const { t } = useTranslation();
  if (!opportunity?.id) return null;

  const { approved } = opportunity;

  return (
    <View className="mx-auto flex-row items-center space-x-2" style={style}>
      {approved ? (
        <>
          <Icon name="check-circle-outline" className="text-lime-500" />
          <Text className="text-lime-600">{t("opportunity.status.approved")}</Text>
        </>
      ) : (
        <>
          <Icon name="clock-outline" className="text-yellow-500" />
          <Text className="text-yellow-600">{t("opportunity.status.pending")}</Text>
        </>
      )}
    </View>
  );
};
export default OpportunityApprovalStatus;

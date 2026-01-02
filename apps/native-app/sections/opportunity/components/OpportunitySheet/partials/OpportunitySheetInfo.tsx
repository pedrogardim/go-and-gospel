import React from "react";
import { View } from "react-native";
import { Text, Tag } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useTranslation } from "react-i18next";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import colors from "tailwindcss/colors";

interface OpportunitySheetInfoProps {
  opportunity: Opportunity;
}

export const OpportunitySheetInfo: React.FC<OpportunitySheetInfoProps> = ({ opportunity }) => {
  const { t } = useTranslation();
  const { skills } = useVolunteerSkills();

  const getSkillLabel = (id: number) => {
    return skills.find((s) => s.id === id)?.skill_name || id.toString();
  };

  const getSkillIcon = (id: number) => {
    return skills.find((s) => s.id === id)?.icon;
  };

  const getSkillColor = (id: number) => {
    return skills.find((s) => s.id === id)?.color as keyof typeof colors | undefined;
  };

  return (
    <View className="mt-4">
      {/* Description */}
      <Text className="text-xl font-bold text-neutral-900 mb-2">
        {t("opportunity.details.sections.description", "Sobre a oportunidade")}
      </Text>
      <Text className="text-base text-neutral-600 leading-6 mb-6">{opportunity.description}</Text>

      {/* Requirements */}
      {opportunity.requirements && opportunity.requirements.length > 0 && (
        <View className="mb-6">
          <Text className="text-xl font-bold text-neutral-900 mb-3">
            {t("opportunity.details.sections.requirements", "Requisitos")}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {opportunity.requirements.map((reqId) => {
              const skillId = Number(reqId);
              const icon = getSkillIcon(skillId);
              return (
                <Tag
                  key={reqId}
                  label={getSkillLabel(skillId)}
                  selected
                  icon={icon}
                  color={"blue"}
                  className="px-3 py-1.5"
                />
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};

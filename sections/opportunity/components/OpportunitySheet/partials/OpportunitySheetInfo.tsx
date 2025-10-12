import { View } from "react-native";
import { useTranslation } from "react-i18next";
import colors from "tailwindcss/colors";

import { TagCloud, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";

type OpportunitySheetInfoProps = {
  opportunity: Opportunity;
};

export const OpportunitySheetInfo = ({ opportunity }: OpportunitySheetInfoProps) => {
  const { t } = useTranslation();
  const { skills } = useVolunteerSkills();

  const { requirements, description } = opportunity;

  return (
    <View className="mb-4">
      {/* Requirements Tags */}
      <TagCloud
        className="w-full mb-2"
        allSelected
        options={requirements
          .map((reqId) => {
            const skill = skills.find((s) => s.id === reqId);
            return skill
              ? {
                  label: skill.skill_name,
                  value: reqId.toString(),
                  color: skill.color as keyof typeof colors,
                  icon: skill.icon,
                }
              : null;
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)}
      />

      {/* Description Section */}
      <View>
        <Text className="text-lg font-semibold text-neutral-900 mb-3">
          {t("opportunity.details.sections.about")}
        </Text>
        <Text className="text-base text-neutral-700 leading-6">
          {description || t("opportunity.details.noDescription")}
        </Text>
      </View>
    </View>
  );
};

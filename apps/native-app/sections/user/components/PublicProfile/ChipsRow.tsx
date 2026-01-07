import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import colors from "tailwindcss/colors";

import { TagCloud } from "@/components";
import { MaterialIconType } from "@/components/ui/foundation/Icon";
import { TagCloudOption } from "@/components/ui/forms/TagCloud/TagCloud";
import { VolunteerSkill } from "@/user/domain/VolunteerSkill";
import { OrganizationArea } from "@/user/domain/OrganizationArea";
import { organizationAreas } from "@/user/domain/OrganizationArea";

interface ChipsRowProps {
  skills?: VolunteerSkill[];
  areas?: string[];
  t: ReturnType<typeof useTranslation>["t"];
}

export const ChipsRow: React.FC<ChipsRowProps> = ({ skills, areas, t }) => {
  const hasSkills = skills && skills.length > 0;
  const hasAreas = areas && areas.length > 0;

  if (!hasSkills && !hasAreas) return null;

  const skillOptions: TagCloudOption[] =
    skills?.map((skill) => ({
      label: skill.skill_name,
      value: skill.id.toString(),
      color: (skill.color as keyof typeof colors) || "blue",
      icon: (skill.icon as MaterialIconType) || undefined,
    })) || [];

  const areaOptions: TagCloudOption[] =
    areas?.map((areaKey) => {
      const areaData = organizationAreas[areaKey as OrganizationArea];
      return {
        label: t(`organization.areas.${areaKey}`, areaKey),
        value: areaKey,
        color: areaData?.color || "blue",
        icon: areaData?.icon || undefined,
      };
    }) || [];

  const options = [...skillOptions, ...areaOptions];

  if (options.length === 0) return null;

  return (
    <View className="px-4 py-4 mb-2">
      <TagCloud allSelected options={options} />
    </View>
  );
};

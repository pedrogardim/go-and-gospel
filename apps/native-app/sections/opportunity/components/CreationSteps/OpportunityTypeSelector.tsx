import { View, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { Text } from "@/components";
import clsx from "clsx";
import { UseFormReturn } from "react-hook-form";
import { OpportunityCreationForm } from "@/opportunity/domain/OpportunityCreationForm";

interface OpportunityTypeSelectorProps {
  form: UseFormReturn<OpportunityCreationForm>;
  className?: string;
}

export const OpportunityTypeSelector = ({ form, className }: OpportunityTypeSelectorProps) => {
  const { t } = useTranslation();
  const isEvent = form.watch("is_event") ?? false;

  const selectType = (nextIsEvent: boolean) => {
    form.setValue("is_event", nextIsEvent, { shouldValidate: true });
    if (!nextIsEvent) {
      form.setValue("end_date", undefined, { shouldValidate: true });
    }
  };

  return (
    <View className={className}>
      <Text className="text-xs text-gray-500 mb-2 font-medium">
        {t("opportunity.creation.fields.type")}
      </Text>
      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={() => selectType(false)}
          className={clsx(
            "flex-1 py-3 px-4 rounded-full border-2",
            !isEvent ? "bg-primary border-primary" : "bg-white border-gray-400"
          )}
        >
          <Text
            className={clsx(
              "text-center font-medium",
              !isEvent ? "text-white" : "text-gray-700"
            )}
          >
            {t("opportunity.creation.types.opportunity")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => selectType(true)}
          className={clsx(
            "flex-1 py-3 px-4 rounded-full border-2",
            isEvent ? "bg-primary border-primary" : "bg-white border-gray-400"
          )}
        >
          <Text
            className={clsx(
              "text-center font-medium",
              isEvent ? "text-white" : "text-gray-700"
            )}
          >
            {t("opportunity.creation.types.event")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

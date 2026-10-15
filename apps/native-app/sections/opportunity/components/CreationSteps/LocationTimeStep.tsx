import { useState } from "react";
import { View, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, DatePicker, Text } from "@/components";
import { UseFormReturn } from "react-hook-form";
import { OpportunityCreationForm } from "@/opportunity/domain/OpportunityCreationForm";
import LocationAutocomplete from "@/maps/components/LocationAutocomplete/LocationAutocomplete";
import clsx from "clsx";

interface LocationTimeStepProps {
  form: UseFormReturn<OpportunityCreationForm>;
  onNext?: () => void;
}

const TIME_PERIODS = [
  { label: "Morning", value: "morning", time: "09:00" },
  { label: "Afternoon", value: "afternoon", time: "14:00" },
  { label: "Evening", value: "evening", time: "18:00" },
];

export const LocationTimeStep = ({ form, onNext }: LocationTimeStepProps) => {
  const { t } = useTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);

  const handlePeriodSelect = (period: string, time: string) => {
    setSelectedPeriod(period);
    const currentDate = form.getValues("start_date") || new Date();
    const [hours, minutes] = time.split(":").map(Number);
    currentDate.setHours(hours, minutes, 0, 0);
    form.setValue("start_date", currentDate);
  };

  return (
    <View className="flex-1">
      <Text className="font-bold text-3xl mb-4">
        {t("opportunity.creation.titles.locationTime")}
      </Text>
      <Text className="text-neutral-500 mb-6">{t("opportunity.creation.helper.locationTime")}</Text>

      {/* Location Field */}
      <LocationAutocomplete
        name="location"
        control={form.control}
        label={t("opportunity.creation.fields.location")}
        placeholder={t("opportunity.creation.placeholders.location")}
        className="mb-4"
      />

      {/* Date Picker */}
      <DatePicker
        name="start_date"
        control={form.control}
        label={t("opportunity.creation.fields.startDate")}
        className="mb-4"
      />

      {/* Time Period Suggestions */}
      <View className="mb-8">
        <Text className="text-xs text-gray-500 mb-2 font-medium">
          {t("opportunity.creation.fields.timePeriod")}
        </Text>
        <View className="flex-row gap-2">
          {TIME_PERIODS.map((period) => (
            <TouchableOpacity
              key={period.value}
              onPress={() => handlePeriodSelect(period.value, period.time)}
              className={clsx(
                "flex-1 py-3 px-4 rounded-full border-2",
                selectedPeriod === period.value
                  ? "bg-primary border-primary"
                  : "bg-white border-gray-400"
              )}
            >
              <Text
                className={clsx(
                  "text-center font-medium",
                  selectedPeriod === period.value ? "text-white" : "text-gray-700"
                )}
              >
                {t(`opportunity.creation.timePeriods.${period.value}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Button
        label={t("action.next")}
        testID="opportunity-next"
        onPress={async () => {
          const isValid = await form.trigger(["location", "start_date"]);
          if (isValid) {
            onNext?.();
          }
        }}
        className="mt-auto"
      />
    </View>
  );
};

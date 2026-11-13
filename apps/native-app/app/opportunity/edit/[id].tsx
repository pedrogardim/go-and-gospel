import React, { useEffect, useMemo, useState } from "react";
import { Alert, View, TouchableOpacity, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import clsx from "clsx";

import {
  Button,
  Container,
  DatePicker,
  ImagePicker,
  Input,
  Spinner,
  TagCloud,
  Text,
} from "@/components";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useOpportunityEdit } from "@/opportunity/application/useOpportunityEdit";
import { useOpportunityDelete } from "@/opportunity/application/useOpportunityDelete";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQueryClient } from "react-query";
import LocationAutocomplete from "@/maps/components/LocationAutocomplete/LocationAutocomplete";
import { OpportunityTypeSelector } from "@/opportunity/components/CreationSteps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TIME_PERIODS = [
  { label: "Morning", value: "morning", time: "09:00" },
  { label: "Afternoon", value: "afternoon", time: "14:00" },
  { label: "Evening", value: "evening", time: "18:00" },
] as const;

export default function OpportunityEdit() {
  const { t } = useTranslation();
  const id = useLocalSearchParams().id as string;
  const { bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { skills } = useVolunteerSkills();

  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);

  const { opportunity, form, onSubmit, isLoading } = useOpportunityEdit({
    id,
    onSuccess: () => {
      queryClient.invalidateQueries(["opportunity", id]);
      router.push("/opportunities");
    },
  });
  const { onDelete, isLoading: isDeleteLoading } = useOpportunityDelete();
  const isEvent = form.watch("is_event") ?? false;

  useEffect(() => {
    if (opportunity?.period) {
      setSelectedPeriod(opportunity.period);
    }
  }, [opportunity?.period]);

  const skillOptions = useMemo(
    () =>
      skills.map((skill) => ({
        value: skill.id,
        label: skill.skill_name,
        icon: skill.icon,
        color: skill.color as any,
      })),
    [skills]
  );

  const handleDeletePress = () => {
    Alert.alert(t("opportunity.delete.title"), t("opportunity.delete.text"), [
      { text: t("action.cancel"), style: "cancel" },
      { text: t("action.delete"), style: "destructive", onPress: onDelete },
    ]);
  };

  const handlePeriodSelect = (period: string, time: string) => {
    setSelectedPeriod(period);
    form.setValue("period", period as "morning" | "afternoon" | "evening");
    const currentDate = form.getValues("start_date") || new Date();
    const [hours, minutes] = time.split(":").map(Number);
    currentDate.setHours(hours, minutes, 0, 0);
    form.setValue("start_date", currentDate);
  };

  const handleSaveAsDraft = async () => {
    form.setValue("active", false);
    await onSubmit();
  };

  const handleSaveAndPublish = async () => {
    form.setValue("active", true);
    await onSubmit();
  };

  const isActive = opportunity?.active ?? false;

  return (
    <>
      <Container scroll showBack className="flex-1">
        {/* Header Section */}
        <View className="flex-row items-center justify-between mb-6">
          <Text className="font-bold text-3xl flex-1">{t("opportunity.edit.title")}</Text>
          <View
            className={clsx("px-3 py-1 rounded-full", isActive ? "bg-green-100" : "bg-gray-200")}
          >
            <Text
              className={clsx(
                "text-xs font-bold uppercase",
                isActive ? "text-green-700" : "text-gray-600"
              )}
            >
              {isActive
                ? t("opportunity.edit.status.published")
                : t("opportunity.edit.status.draft")}
            </Text>
          </View>
        </View>

        {/* Scrollable Form */}
        <ScrollView className="flex-1 mb-20" showsVerticalScrollIndicator={false}>
          {/* Main Form Fields */}
          <View className="gap-4">
            {/* 1. Título da Missão */}
            <Input
              name="title"
              control={form.control}
              label={t("opportunity.creation.fields.title")}
              placeholder={t("opportunity.edit.placeholders.titleExample")}
            />

            {/* 2. Categoria (Tipo de Ministério) */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                {t("opportunity.creation.fields.ministryType")}
              </Text>
              <TagCloud name="requirements" control={form.control} options={skillOptions} max={3} />
            </View>

            {/* 3. Tipo: Oportunidade / Evento */}
            <OpportunityTypeSelector form={form} />

            {/* 4. Localização */}
            <LocationAutocomplete
              name="location"
              control={form.control}
              label={t("opportunity.creation.fields.location")}
              placeholder={t("opportunity.creation.placeholders.location")}
            />

            {/* 5. Data e Horário */}
            <DatePicker
              name="start_date"
              control={form.control}
              label={t("opportunity.creation.fields.startDate")}
            />

            {isEvent && (
              <DatePicker
                name="end_date"
                control={form.control}
                label={t("opportunity.creation.fields.endDate")}
              />
            )}

            {/* Time Period Selector */}
            <View>
              <Text className="text-xs text-gray-500 mb-2 font-medium">
                {t("opportunity.creation.fields.timePeriod")}
              </Text>
              <View className="flex-row gap-2">
                {TIME_PERIODS.map((period) => (
                  <TouchableOpacity
                    key={period.value}
                    testID={`opportunity-period-${period.value}`}
                    onPress={() => handlePeriodSelect(period.value, period.time)}
                    className={clsx(
                      "flex-1 py-3 px-2 rounded-full border",
                      selectedPeriod === period.value
                        ? "bg-primary border-primary"
                        : "bg-white border-gray-400"
                    )}
                  >
                    <Text
                      className={clsx(
                        "text-center font-medium text-xs",
                        selectedPeriod === period.value ? "text-white" : "text-gray-700"
                      )}
                    >
                      {t(`opportunity.creation.timePeriods.${period.value}`)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 5. Descrição Curta */}
            <Input
              name="description"
              control={form.control}
              label={t("opportunity.creation.fields.description")}
              placeholder={t("opportunity.creation.placeholders.description")}
              type="textarea"
              maxLength={150}
            />

            {/* 6. Imagem da Oportunidade */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                {t("opportunity.edit.fields.imageOptional")}
              </Text>
              <ImagePicker icon="camera" name="images.0" control={form.control} />
            </View>
          </View>

          {/* Advanced Fields (Collapsable) */}
          <View className="mt-6">
            <Text className="text-sm font-bold text-gray-700 mb-2 flex-row items-center">
              {t("opportunity.edit.fields.moreOptions")}
            </Text>
            {/* <Collapsable height={100}> */}

            {/* Número de Vagas */}
            <Input
              name="vacancies"
              control={form.control}
              label={t("opportunity.edit.fields.vacancies")}
              placeholder={t("opportunity.edit.placeholders.vacanciesExample")}
              inputMode="numeric"
              keyboardType="numeric"
            />

            {/* Duração */}
            {/* <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Duração</Text>
                <View className="flex-row gap-2">
                  <Input
                    name="duration"
                    control={form.control}
                    placeholder="Ex: 2"
                    className="flex-1"
                    inputMode="numeric"
                    keyboardType="numeric"
                  />
                  <Picker
                    name="durationMultiplier"
                    items={[
                      { label: t("opportunity.creation.duration.days"), value: 1 },
                      { label: t("opportunity.creation.duration.weeks"), value: 7 },
                      { label: t("opportunity.creation.duration.months"), value: 30 },
                    ]}
                    control={form.control}
                    className="flex-1"
                  />
                </View>
              </View> */}

            {/* </Collapsable> */}
          </View>

          {/* Spacing for fixed footer */}
        </ScrollView>

        {/* Fixed Footer Actions */}

        <Spinner visible={isLoading || isDeleteLoading} />
      </Container>
      <View
        className="bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4 gap-y-2"
        style={{ paddingBottom: bottom }}
      >
        <View className="flex-row gap-2">
          {/* Delete Button */}
          <Button
            onPress={handleDeletePress}
            label={t("opportunity.edit.actions.delete")}
            variant="danger"
            icon="delete"
            className="flex-1"
          />

          {/* Save as Draft Button */}
          <Button
            onPress={handleSaveAsDraft}
            label={t("opportunity.edit.actions.saveAsDraft")}
            testID="opportunity-draft"
            variant="secondary"
            icon="bookmark-outline"
            className="flex-1"
          />

          {/* Save and Publish Button */}
        </View>
        <View className="flex-row gap-2">
          {/* Save and Publish Button */}
          <Button
            onPress={handleSaveAndPublish}
            label={t("opportunity.edit.actions.update")}
            icon="check"
            testID="opportunity-save"
            className="flex-1"
          />
        </View>
      </View>
    </>
  );
}

import { useCallback } from "react";
import { Href, useFocusEffect, useRouter } from "expo-router";
import { UseFormReturn } from "react-hook-form";
import { OpportunityCreationForm } from "@/opportunity/domain/OpportunityCreationForm";
import { useOpportunityCreationContext } from "@/opportunity/context/OpportunityCreationContext";

export type OpportunityCreationScreen =
  | "index"
  | "details"
  | "duration"
  | "requirements"
  | "location"
  | "images"
  | "summary";

const opportunityCreationFlow: OpportunityCreationScreen[] = [
  "index",
  "details",
  "duration",
  "requirements",
  "location",
  "images",
  "summary",
];

const fieldsByScreen: Record<OpportunityCreationScreen, (keyof OpportunityCreationForm)[]> = {
  index: [],
  details: ["title", "description"],
  duration: ["duration", "start_date", "end_date"],
  requirements: ["requirements"],
  location: ["location"],
  images: ["images"],
  summary: [],
};

export const getNextScreen = (current: OpportunityCreationScreen) => {
  const steps = opportunityCreationFlow;
  const nextIndex = steps.indexOf(current) + 1;
  const isLast = nextIndex > steps.length - 1;
  const nextScreen: Href = `/opportunity/creation/${steps[nextIndex]}`;
  return { nextScreen, isLast };
};

export const useOpportunityCreationStep = (screen: OpportunityCreationScreen) => {
  const router = useRouter();
  const { form, onSubmit } = useOpportunityCreationContext();
  const { trigger, clearErrors } = form as UseFormReturn<OpportunityCreationForm>;

  const onNext = async () => {
    const isValid = await trigger(fieldsByScreen[screen]);
    if (!isValid) return;
    const { nextScreen, isLast } = getNextScreen(screen);
    isLast ? onSubmit() : router.push(nextScreen);
  };

  useFocusEffect(
    useCallback(() => {
      clearErrors();
    }, [screen])
  );

  return { form, onNext };
};



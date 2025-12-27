import { FormStepper } from "@/components";
import {
  BasicInfoStep,
  LocationTimeStep,
  DescriptionStep,
} from "@/opportunity/components/CreationSteps";
import { useOpportunityCreation } from "@/opportunity/application/useOpportunityCreation";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useModal } from "@/auth/context/ModalContext";

export default function OpportunityCreation() {
  const router = useRouter();
  const variant = useUserVariant();
  const { openModal } = useModal();
  const { form, onSubmit } = useOpportunityCreation({
    onSuccess: () => router.replace("/(main)/"),
  });

  useFocusEffect(
    useCallback(() => {
      if (variant === "visitor") {
        openModal("auth-gate");
        router.replace("/(main)");
      }
    }, [variant, openModal, router])
  );

  if (variant === "visitor") {
    return null;
  }

  return (
    <FormStepper
      progressKey="opportunity.creation.progress"
      steps={[
        <BasicInfoStep key="basic-info" form={form} />,
        <LocationTimeStep key="location-time" form={form} />,
        <DescriptionStep key="description" form={form} onSubmit={onSubmit} />,
      ]}
    />
  );
}

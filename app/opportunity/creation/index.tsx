import { FormStepper } from "@/components";
import {
  BasicInfoStep,
  LocationTimeStep,
  DescriptionStep,
} from "@/opportunity/components/CreationSteps";
import { useOpportunityCreation } from "@/opportunity/application/useOpportunityCreation";
import { useRouter } from "expo-router";

export default function OpportunityCreation() {
  const router = useRouter();
  const { form, onSubmit } = useOpportunityCreation({
    onSuccess: () => router.replace("/(main)/"),
  });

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

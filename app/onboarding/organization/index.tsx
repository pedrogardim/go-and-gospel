import { useOrganizationOnboarding } from "@/profiling/hooks/useOrganizationOnboarding";
import { OnboardingStepper } from "@/profiling/components/OnboardingStepper";
import { OrgInfoStep } from "@/profiling/components/OrganizationOnboarding/OrgInfoStep";
import { PermissionsStep } from "@/profiling/components/OrganizationOnboarding/PermissionsStep";

export default function OrganizationOnboarding() {
  const { form, onSubmit, isLoading } = useOrganizationOnboarding();

  return (
    <OnboardingStepper
      steps={[
        <OrgInfoStep key={0} form={form} onNext={() => {}} />,
        <PermissionsStep key={1} onFinish={onSubmit} isLoading={isLoading} />,
      ]}
    />
  );
}

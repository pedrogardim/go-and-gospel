import { useVolunteerOnboarding } from "@/profiling/hooks/useVolunteerOnboarding";
import { OnboardingStepper } from "@/profiling/components/OnboardingStepper";
import { SkillsLocationStep } from "@/profiling/components/VolunteerOnboarding/SkillsLocationStep";
import { PermissionsStep } from "@/profiling/components/VolunteerOnboarding/PermissionsStep";

export default function VolunteerOnboarding() {
  const { form, onSubmit, isLoading } = useVolunteerOnboarding();

  return (
    <OnboardingStepper
      steps={[
        <SkillsLocationStep key={0} form={form} onNext={() => {}} />,
        <PermissionsStep key={1} onFinish={onSubmit} isLoading={isLoading} />,
      ]}
    />
  );
}

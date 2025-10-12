import { ReactElement } from "react";
import { FormStepper } from "@/components";

interface OnboardingStepperProps {
  steps: ReactElement[];
}

/**
 * @deprecated Use FormStepper instead. This component is kept for backwards compatibility.
 */
export const OnboardingStepper = ({ steps }: OnboardingStepperProps) => {
  return <FormStepper steps={steps} progressKey="onboarding.progress" />;
};

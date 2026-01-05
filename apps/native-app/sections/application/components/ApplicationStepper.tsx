import React, { useMemo } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import clsx from "clsx";

import { Text } from "@/components";
import { ApplicationStatus } from "@/application/domain/Application";

export interface ApplicationStepperProps {
  status?: ApplicationStatus;
  /** Show labels for all steps or only current step */
  showAllLabels?: boolean;
}

type StepKey = "sent" | "inReview" | "approved";

interface Step {
  key: StepKey;
  label: string;
  isCompleted: boolean;
  isCurrent: boolean;
}

export const ApplicationStepper: React.FC<ApplicationStepperProps> = ({
  status,
  showAllLabels = true,
}) => {
  const { t } = useTranslation();

  // Map status to current step
  // This should align with the badge status labels:
  // - Pending = "Pending" (badge) → "In Review" (timeline step current)
  // - Approved = "Approved" (badge) → "Approved" (timeline step current)
  const currentStep = useMemo<StepKey>(() => {
    switch (status) {
      case ApplicationStatus.Approved:
      case ApplicationStatus.Completed:
        return "approved";
      case ApplicationStatus.Denied:
        // Denied applications were reviewed, so they're at "inReview" step
        return "inReview";
      case ApplicationStatus.Pending:
        // Pending means it's being reviewed, so current step is "inReview"
        return "inReview";
      case ApplicationStatus.Canceled:
        // Canceled applications fallback to "sent"
        return "sent";
      default:
        // Fallback to "sent" for unknown statuses
        return "sent";
    }
  }, [status]);

  // Build steps array
  // Use status labels when appropriate to ensure consistent nomenclature:
  // "Sent" -> "Pending" -> "Approved"
  const steps = useMemo<Step[]>(() => {
    // Determine label for "inReview" step based on status
    // When status is Pending, use "Pending" to match badge
    // When status is Denied, use "In Review" (it was reviewed)
    const inReviewLabel =
      status === ApplicationStatus.Pending
        ? t("applications.status.pending")
        : t("applications.timeline.inReview");

    const allSteps: Step[] = [
      {
        key: "sent",
        label: t("applications.timeline.sent"),
        // Always completed (application was sent)
        isCompleted: true,
        isCurrent: currentStep === "sent",
      },
      {
        key: "inReview",
        label: inReviewLabel,
        // Completed if we're at "approved" step
        isCompleted: currentStep === "approved",
        isCurrent: currentStep === "inReview",
      },
      {
        key: "approved",
        label: t("applications.timeline.approved"),
        // Completed if we're at "approved" step
        isCompleted: currentStep === "approved",
        isCurrent: currentStep === "approved",
      },
    ];

    return allSteps;
  }, [currentStep, status, t]);

  return (
    <View className="flex-row items-start">
      {steps.map((step, index) => {
        const isCompleted = step.isCompleted;
        const isCurrent = step.isCurrent;
        const previousStep = index > 0 ? steps[index - 1] : null;
        const previousCompleted = previousStep?.isCompleted ?? false;

        // Determine circle style
        const circleStyle = clsx(
          "w-5 h-5",
          "rounded-full items-center justify-center",
          isCompleted
            ? "bg-primary"
            : isCurrent
            ? "bg-primary border-2 border-primary-dark"
            : "bg-transparent border-2 border-neutral-300"
        );

        // Show label based on showAllLabels prop
        const shouldShowLabel = showAllLabels || isCurrent;

        return (
          <React.Fragment key={step.key}>
            {index > 0 && (
              <View className="flex-1 self-center" style={{ marginBottom: 12 }}>
                <View
                  className={clsx("h-[2px]", previousCompleted ? "bg-primary" : "bg-neutral-200")}
                />
              </View>
            )}
            <View className="items-center flex-shrink-0" style={{ minWidth: 70 }}>
              <View className={circleStyle}>
                {isCompleted && <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />}
              </View>
              {shouldShowLabel && (
                <Text
                  className={clsx(
                    "text-xs mt-1.5 text-center",
                    isCompleted || isCurrent ? "text-primary font-medium" : "text-neutral-400"
                  )}
                  numberOfLines={1}
                  accessibilityLabel={step.label}
                >
                  {step.label}
                </Text>
              )}
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
};

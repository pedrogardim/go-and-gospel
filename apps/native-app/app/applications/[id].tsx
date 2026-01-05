import React, { useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

import { useApplicationDetails } from "@/application/application/useApplicationDetails";
import { ApplicationDetail } from "@/application/components/ApplicationDetail";
import { ApplicationDetailSkeleton } from "@/application/components/ApplicationDetailSkeleton";

export default function ApplicationDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: application, isLoading, error } = useApplicationDetails(id!);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!application || error)) {
      router.back();
    }
  }, [isLoading, application, error, router]);

  if (isLoading) {
    return <ApplicationDetailSkeleton />;
  }

  if (!application || error) {
    return null; // Será redirecionado pelo useEffect
  }

  return <ApplicationDetail application={application} />;
}

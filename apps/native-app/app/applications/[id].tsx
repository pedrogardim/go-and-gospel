import React from "react";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";

import { useApplicationDetails } from "@/application/application/useApplicationDetails";
import { ApplicationDetail } from "@/application/components/ApplicationDetail";
import { Container, Text } from "@/components";

export default function ApplicationDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: application, isLoading, error } = useApplicationDetails(id!);

  if (isLoading) {
    return (
      <Container className="justify-center items-center">
        <ActivityIndicator size="large" color="#6366f1" />
      </Container>
    );
  }

  if (error || !application) {
    return (
      <Container className="justify-center items-center p-4">
        <Text className="text-red-500 font-bold text-center">
          Error loading application. Please try again.
        </Text>
      </Container>
    );
  }

  return <ApplicationDetail application={application} />;
}

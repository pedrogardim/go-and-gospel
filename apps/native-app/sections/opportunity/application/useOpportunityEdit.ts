import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";

import {
  OpportunityCreationForm,
  createOpportunityCreationSchema,
} from "@/opportunity/domain/OpportunityCreationForm";
import { useUserStore } from "@/user/store/useUserStore";
import { useOpportunityDetails } from "@/opportunity/application/useOpportunityDetails";
import { parseDuration } from "@/opportunity/utils/parser";
import { useApi } from "@/common/context/ApiContext";

type UseOpportunityEditParams = {
  id: string;
  onSuccess: () => void;
};

export const useOpportunityEdit = ({ id, onSuccess }: UseOpportunityEditParams) => {
  const { t } = useTranslation();
  const { repo } = useApi();
  const { user } = useUserStore();
  const { opportunity } = useOpportunityDetails(id);

  const form = useForm<OpportunityCreationForm>({
    resolver: zodResolver(createOpportunityCreationSchema(t)),
    mode: "onChange",
  });

  const { mutateAsync: updateOpportunity, isLoading } = useMutation(repo?.opportunity.update, {
    onSuccess,
  });

  const onSubmit = async () => {
    const { trigger, getValues } = form;
    const valid = await trigger();
    if (valid) {
      const opportunity = getValues();
      // Filter out empty strings from images array
      const images = opportunity.images?.filter((img) => img && img.trim() !== "") || [];
      const isEvent = Boolean(opportunity.is_event);

      updateOpportunity({
        id,
        org_user_id: user?.id,
        title: opportunity.title,
        description: opportunity.description,
        start_date: opportunity.start_date,
        end_date: isEvent && opportunity.end_date ? opportunity.end_date.toISOString() : null,
        period: opportunity.period,
        duration: opportunity.duration,
        requirements: opportunity.requirements,
        location_geography: `POINT(${opportunity.location.longitude} ${opportunity.location.latitude})`,
        location_address: opportunity.location.locationName,
        country: opportunity.location.country,
        vacancies: opportunity.vacancies,
        images: images.length > 0 ? images : undefined,
        active: opportunity.active,
      } as any);
    }
  };

  useEffect(() => {
    if (!opportunity) return;
    const hasEndDate = Boolean(opportunity.end_date);
    form.reset({
      title: opportunity.title,
      description: opportunity.description,
      start_date: opportunity.start_date ? new Date(opportunity.start_date) : undefined,
      end_date: hasEndDate ? new Date(opportunity.end_date as string) : undefined,
      is_event: hasEndDate,
      period: opportunity.period,
      duration: opportunity.duration || undefined,
      requirements: opportunity.requirements,
      images: opportunity.images && opportunity.images.length > 0 ? opportunity.images : [""],
      location: {
        locationName: opportunity.location_address || "",
        city: "",
        state: "",
        country: opportunity.country || "",
        latitude: opportunity.lat || 0,
        longitude: opportunity.long || 0,
      },
      vacancies: opportunity.vacancies ?? undefined,
      active: opportunity.active,
    });
  }, [opportunity, form]);

  return { form, onSubmit, isLoading, opportunity };
};

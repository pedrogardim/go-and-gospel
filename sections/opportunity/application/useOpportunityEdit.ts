import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  OpportunityCreationForm,
  opportunityCreationSchema,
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
  const { repo } = useApi();
  const { user } = useUserStore();
  const { opportunity } = useOpportunityDetails(id);

  const form = useForm<OpportunityCreationForm>({
    resolver: zodResolver(opportunityCreationSchema),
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
      updateOpportunity({
        id,
        org_user_id: user?.id,
        title: opportunity.title,
        description: opportunity.description,
        start_date: opportunity.start_date,
        end_date: opportunity.end_date,
        duration: opportunity.duration,
        requirements: opportunity.requirements,
        location_geography: `POINT(${opportunity.location.long} ${opportunity.location.lat})`,
        location_address: opportunity.location.name,
        country: opportunity.location.country,
        vacancies: opportunity.vacancies,
        contact_name: opportunity.contact_name,
        contact_email: opportunity.contact_email,
        contact_phone: opportunity.contact_phone,
        images: opportunity.images,
      });
    }
  };

  useEffect(() => {
    if (!opportunity) return;
    form.reset({
      title: opportunity.title,
      description: opportunity.description,
      start_date: opportunity.start_date ? new Date(opportunity.start_date) : undefined,
      end_date: opportunity.end_date ? new Date(opportunity.end_date) : undefined,
      duration: opportunity.duration || undefined,
      requirements: opportunity.requirements,
      images: opportunity.images || [],
      location: {
        lat: opportunity.lat || 0,
        long: opportunity.long || 0,
        name: opportunity.location_address || "",
        country: opportunity.country || "",
      },
      vacancies: opportunity.vacancies,
      contact_name: opportunity.contact_name,
      contact_email: opportunity.contact_email,
      contact_phone: opportunity.contact_phone,
    });
  }, [opportunity, form]);

  return { form, onSubmit, isLoading, opportunity };
};



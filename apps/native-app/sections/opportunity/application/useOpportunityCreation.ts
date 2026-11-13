import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";

import {
  OpportunityCreationForm,
  createOpportunityCreationSchema,
} from "@/opportunity/domain/OpportunityCreationForm";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";

interface useOpportunityCreationParams {
  onSuccess: () => void;
}

export const useOpportunityCreation = ({
  onSuccess: successCallback,
}: useOpportunityCreationParams) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useUserStore();
  const { repo } = useApi();

  const form = useForm<OpportunityCreationForm>({
    resolver: zodResolver(createOpportunityCreationSchema(t)),
    mode: "onBlur",
    defaultValues: {
      start_date: new Date(),
      is_event: false,
    },
  });

  const { getValues } = form;

  const onSuccess = () => {
    queryClient.invalidateQueries(["listOpportunities", "myOpportunities"]);
    successCallback();
  };

  const { mutate: createOpportunity } = useMutation(repo?.opportunity.create, { onSuccess });

  const onSubmit = () => {
    const values = getValues();
    const isEvent = Boolean(values.is_event);
    createOpportunity({
      org_user_id: user?.id || "",
      title: values.title,
      description: values.description,
      start_date: values.start_date,
      period: values.period,
      end_date: isEvent ? values.end_date : null,
      duration: values.duration,
      requirements: values.requirements,
      location_geography: `POINT(${values.location.longitude} ${values.location.latitude})`,
      location_address: values.location.locationName,
      country: values.location.country,
      vacancies: values.vacancies,
      contact_name: values.contact_name,
      contact_email: values.contact_email,
      contact_phone: values.contact_phone,
      images: values.images,
    } as any);
  };

  return { form, onSubmit };
};

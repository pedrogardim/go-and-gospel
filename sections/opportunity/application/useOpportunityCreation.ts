import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "react-query";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  OpportunityCreationForm,
  opportunityCreationSchema,
} from "@/opportunity/domain/OpportunityCreationForm";
import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";

interface useOpportunityCreationParams {
  onSuccess: () => void;
}

export const useOpportunityCreation = ({
  onSuccess: successCallback,
}: useOpportunityCreationParams) => {
  const queryClient = useQueryClient();
  const { user } = useUserStore();
  const { repo } = useApi();

  const form = useForm<OpportunityCreationForm>({
    resolver: zodResolver(opportunityCreationSchema),
    mode: "onBlur",
  });

  const { getValues } = form;

  const onSuccess = () => {
    queryClient.invalidateQueries(["listOpportunities", "myOpportunities"]);
    successCallback();
  };

  const { mutate: createOpportunity } = useMutation(repo?.opportunity.create, { onSuccess });

  const onSubmit = () => {
    const values = getValues();
    createOpportunity({
      org_user_id: user?.id,
      title: values.title,
      description: values.description,
      start_date: values.start_date,
      end_date: values.end_date,
      duration: values.duration,
      requirements: values.requirements,
      location_geography: `POINT(${values.location.long} ${values.location.lat})`,
      location_address: values.location.name,
      country: values.location.country,
      vacancies: values.vacancies,
      contact_name: values.contact_name,
      contact_email: values.contact_email,
      contact_phone: values.contact_phone,
      images: values.images,
    });
  };

  return { form, onSubmit };
};



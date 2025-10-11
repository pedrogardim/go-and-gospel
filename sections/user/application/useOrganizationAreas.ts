import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { OrganizationAreaDB } from "../domain/OrganizationAreaDB";

export const useOrganizationAreas = () => {
  const { repo } = useApi();

  const {
    data: areas,
    isLoading,
    error,
  } = useQuery<OrganizationAreaDB[]>({
    queryKey: ["organization-areas"],
    queryFn: () => repo?.organizationArea.getAll() || Promise.resolve([]),
    enabled: !!repo?.organizationArea,
  });

  return {
    areas: areas || [],
    isLoading,
    error,
  };
};

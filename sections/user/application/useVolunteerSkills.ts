import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { VolunteerSkillDB } from "../domain/VolunteerSkillDB";

export const useVolunteerSkills = () => {
  const { repo } = useApi();

  const {
    data: skills,
    isLoading,
    error,
  } = useQuery<VolunteerSkillDB[]>({
    queryKey: ["volunteer-skills"],
    queryFn: () => repo?.volunteerSkill.getAll() || Promise.resolve([]),
    enabled: !!repo?.volunteerSkill,
  });

  return {
    skills: skills || [],
    isLoading,
    error,
  };
};

import { Opportunity } from "@/opportunity/domain/Opportunity";

export type OpportunityVariant = "visitor" | "volunteer" | "organization";

export interface ExploreOpportunityCardProps {
  opportunity: Opportunity;
  variant: OpportunityVariant;
  matchScore?: number;
  onFavorite?: (opportunityId: string) => void;
  onApply?: (opportunity: Opportunity) => void;
  onToggleActive?: (opportunityId: string, currentActive: boolean) => void;
  isFavorited?: boolean;
  applicantsCount?: number;
  newApplicantsCount?: number;
  className?: string;
}

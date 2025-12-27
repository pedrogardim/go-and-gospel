export const opportunityListTypes = ["myOpportunities", "applied"] as const;

export const listTypesIcons: Record<OpportunityListTypes, string> = {
  myOpportunities: "account",
  applied: "handshake",
} as const;

export type OpportunityListTypes = (typeof opportunityListTypes)[number];



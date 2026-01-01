export type HomeMetrics = {
  activeOpportunities: number;
  pendingApplications: number;
  volunteersToday: number;
  impactHoursMonth: number;
  impactChange?: number; // Percentage change from previous month
};

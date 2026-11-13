/**
 * Public wall listing rule (José): announcements stay up through end_date,
 * and are taken down starting the calendar day after the event ends.
 * Opportunities without end_date (ongoing) stay listed.
 */
export const isOpportunityListed = (
  endDate: string | Date | null | undefined,
  today: Date = new Date()
): boolean => {
  if (!endDate) return true;

  const end =
    typeof endDate === "string"
      ? new Date(endDate.includes("T") ? endDate : `${endDate}T00:00:00`)
      : endDate;

  if (Number.isNaN(end.getTime())) return true;

  const endDay = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());

  return endDay >= todayDay;
};

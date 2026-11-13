import dayjs from "dayjs";

export const formatDate = (date: string | Date | null | undefined, fallback: string): string => {
  return date ? dayjs(date).format("DD MMM") : fallback;
};

export const formatDateRange = (
  startDate: string | Date | null | undefined,
  endDate: string | Date | null | undefined,
  fallback: string
): string => {
  if (!startDate && !endDate) return fallback;
  if (!startDate) return formatDate(endDate, fallback);
  if (!endDate) return formatDate(startDate, fallback);

  const start = dayjs(startDate);
  const end = dayjs(endDate);

  if (start.isSame(end, "day")) {
    return start.format("DD MMM");
  }

  if (start.isSame(end, "year")) {
    return `${start.format("DD MMM")} – ${end.format("DD MMM")}`;
  }

  return `${start.format("DD MMM YYYY")} – ${end.format("DD MMM YYYY")}`;
};

export const formatDistance = (distance: number | null | undefined): string => {
  return distance ? `${distance.toFixed(1)} km` : "";
};

export const calculateFillPercentage = (current: number, total: number): number => {
  return Math.round((current / total) * 100);
};

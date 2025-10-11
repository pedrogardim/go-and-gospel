import dayjs from "dayjs";

export const formatDate = (date: string | Date | null | undefined, fallback: string): string => {
  return date ? dayjs(date).format("DD MMM") : fallback;
};

export const formatDistance = (distance: number | null | undefined): string => {
  return distance ? `${distance.toFixed(1)} km` : "";
};

export const calculateFillPercentage = (current: number, total: number): number => {
  return Math.round((current / total) * 100);
};

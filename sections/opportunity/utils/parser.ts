export const parseDuration = (duration: number | null | undefined): [number, number] => {
  if (!duration) return [0, 1];

  const multipliers = [365, 30, 7, 1];
  for (const multiplier of multipliers) {
    if (duration % multiplier === 0) {
      return [duration / multiplier, multiplier];
    }
  }
  return [duration, 1];
};



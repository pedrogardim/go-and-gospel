import React from "react";
import { View } from "react-native";
import clsx from "clsx";

export interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
  showSteps?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  current,
  total,
  className,
  showSteps = false,
}) => {
  const percentage = (current / total) * 100;

  return (
    <View className={clsx("w-full", className)}>
      {showSteps && (
        <View className="flex-row justify-between mb-2">
          {Array.from({ length: total }).map((_, index) => (
            <View
              key={index}
              className={clsx(
                "flex-1 mx-0.5 h-1 rounded-full",
                index < current ? "bg-primary" : "bg-neutral-200"
              )}
            />
          ))}
        </View>
      )}
      {!showSteps && (
        <View className="h-2 bg-neutral-200 rounded-full overflow-hidden">
          <View className="h-full bg-primary rounded-full" style={{ width: `${percentage}%` }} />
        </View>
      )}
    </View>
  );
};

export default ProgressBar;

import React, { useState } from "react";
import { View, ViewProps } from "react-native";
import clsx from "clsx";
import { LinearGradient } from "expo-linear-gradient";
import { neutral } from "tailwindcss/colors";

import { IconButton } from "@/components/ui/actions/IconButton";

export interface CollapsableProps extends ViewProps {
  children: React.ReactNode;
  height?: number;
}

const Collapsable: React.FC<CollapsableProps> = ({ children, height = 200, style, ...props }) => {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <View
      className="overflow-hidden"
      style={[{ maxHeight: collapsed ? height : undefined }, style]}
      {...props}
    >
      {children}
      <LinearGradient
        colors={collapsed ? [neutral[100] + "00", neutral[100] + "99", neutral[100]] : []}
        className={clsx(collapsed && "absolute bottom-0", "w-full h-8")}
      >
        <IconButton
          icon={collapsed ? "chevron-down" : "chevron-up"}
          className="text-neutral-500 self-end"
          size="medium"
          onPress={() => setCollapsed((p) => !p)}
        />
      </LinearGradient>
    </View>
  );
};

export default Collapsable;

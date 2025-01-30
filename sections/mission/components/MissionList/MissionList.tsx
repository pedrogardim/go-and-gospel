import { FlatListProps } from "react-native";

import MissionListItem from "../MissionListItem/MissionListItem";
import { Mission } from "@/mission/domain/Mission";
import { List } from "@/common/components/ui";
import { NoResultsType } from "@/common/components/ui/feedback/NoResults/NoResults";

interface MissionListProps extends Omit<FlatListProps<Mission>, "data" | "renderItem"> {
  missions: Mission[];
  isLoading?: boolean;
  mode: NoResultsType;
  onPlanSelected?: (index: number) => void;
}

const MissionList: React.FC<MissionListProps> = ({
  missions,
  isLoading,
  mode,
  contentContainerStyle,
  ...props
}) => {
  return (
    <List
      refreshing={isLoading}
      contentContainerStyle={{ paddingBottom: 32, ...(contentContainerStyle as any) }}
      data={missions}
      renderItem={({ item, index }) => (
        <MissionListItem mission={item as Mission} key={item.id} index={index} />
      )}
      type={mode}
      isLoading={isLoading}
      {...props}
    />
  );
};

export default MissionList;

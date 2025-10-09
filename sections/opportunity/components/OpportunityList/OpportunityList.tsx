import { FlatListProps } from "react-native";

import OpportunityListItem from "../OpportunityListItem/OpportunityListItem";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { List } from "@/common/components/ui";
import { NoResultsType } from "@/common/components/ui/feedback/NoResults/NoResults";

interface OpportunityListProps extends Omit<FlatListProps<Opportunity>, "data" | "renderItem"> {
  opportunities: Opportunity[];
  isLoading?: boolean;
  mode: NoResultsType;
  onPlanSelected?: (index: number) => void;
}

const OpportunityList: React.FC<OpportunityListProps> = ({
  opportunities,
  isLoading,
  mode,
  contentContainerStyle,
  ...props
}) => {
  return (
    <List
      refreshing={isLoading}
      contentContainerStyle={{ paddingBottom: 32, ...(contentContainerStyle as any) }}
      data={opportunities}
      renderItem={({ item, index }) => (
        <OpportunityListItem opportunity={item as Opportunity} key={item.id} index={index} />
      )}
      type={mode}
      isLoading={isLoading}
      {...props}
    />
  );
};

export default OpportunityList;

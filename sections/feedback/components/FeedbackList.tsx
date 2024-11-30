import { ListFeedbackModes, Feedback } from "@/feedback/domain/Feedback";
import { FeedbackItem } from "./FeedbackItem";
import { List } from "@/common/components";

type FeedbackListProps = {
  data: Feedback[];
  mode: ListFeedbackModes;
  isFetching: boolean;
  refetch: () => void;
};

export const FeedbackList = ({ data, mode, isFetching, refetch }: FeedbackListProps) => {
  return (
    <List
      renderItem={({ item, index }) => <FeedbackItem feedback={item} mode={mode} index={index} />}
      data={data}
      onRefresh={refetch}
      refreshing={isFetching}
      type={mode === "given" ? "feedbackGiven" : "feedbackReceived"}
      isLoading={isFetching}
    />
  );
};

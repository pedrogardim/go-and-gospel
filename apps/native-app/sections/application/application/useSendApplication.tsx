import { useMutation, useQueryClient } from "react-query";

import { useUserStore } from "@/user/store/useUserStore";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { sendMessage } from "@/chat/interface/chatApi";
import { useApi } from "@/common/context/ApiContext";
import { SupabaseError } from "@/common/interface/api";
import { dispatchPush } from "@/notifications/interface/dispatchPush";

export type UseSendApplicationParams = {
  opportunity?: Opportunity;
  onSuccess?: () => void;
  onError: (error: string) => void;
};

export const useSendApplication = ({
  opportunity,
  onError,
  onSuccess,
}: UseSendApplicationParams) => {
  const { repo, client } = useApi();
  const queryClient = useQueryClient();

  const onMutationError = (error: any) => {
    const key = error.code === SupabaseError.Duplicated ? "alreadySent" : "unknown";
    onError(`applications.submission.errors.${key}`);
  };

  const { mutateAsync: sendMessageMutation } = useMutation({
    mutationKey: "sendMessage",
    mutationFn: sendMessage(client),
  });

  const { mutateAsync: createApplication } = useMutation({
    mutationKey: "sendApplication",
    mutationFn: repo?.application.create,
    onSuccess,
    onError: onMutationError,
  });
  const { user } = useUserStore();

  const sendApplication = async ({ message }: { message: string }) => {
    if (!opportunity) return onError("opportunity.errors.notFound");
    if (!user.id || !opportunity.org_user_id) return onError("errors.unknown");

    const application = await createApplication({
      opportunity_id: opportunity.id,
      user_id: user.id,
      application_message: message,
    });

    // Send initial message with the application
    // sender_id = volunteer (user.id), receiver_id = organization (opportunity.org_user_id)
    if (message) {
      await sendMessageMutation({
        sender_id: user.id as string,
        receiver_id: opportunity.org_user_id,
        application_id: application.id,
        content: message,
      });
    }

    queryClient.invalidateQueries(["applications"]);
    dispatchPush(client, { applicationId: application.id, type: "application_received" });
  };

  return { sendApplication };
};



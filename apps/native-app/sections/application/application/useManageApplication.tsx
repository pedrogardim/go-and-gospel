import { useMutation } from "react-query";
import { queryClient } from "@/interface/queryClient";
import { SupabaseError } from "@/common/interface/api";
import { ApplicationStatus } from "../domain/Application";
import { useApi } from "@/common/context/ApiContext";
import { dispatchPush } from "@/notifications/interface/dispatchPush";
import { NotificationType } from "@/notifications/domain/Notification";

interface ManageApplicationParams {
  applicationId: string;
  openAlert: (message: string, text?: string, onConfirm?: () => void) => void | Promise<void>;
  t: (path: string) => string;
}

export const useManageApplication = ({ applicationId, openAlert, t }: ManageApplicationParams) => {
  const { repo, client } = useApi();

  const onSuccess = () => {
    queryClient.invalidateQueries(["applications"]);
  };

  const onError = (error: any) => {
    const key = error.code === SupabaseError.Duplicated ? "alreadySent" : "unknown";
    openAlert(t(`applications.submission.errors.${key}`));
  };

  const { mutateAsync: updateApplication } = useMutation({
    mutationKey: "updateApplication",
    mutationFn: repo?.application.update,
    onSuccess,
    onError,
  });

  const manageApplication = async (status: ApplicationStatus) => {
    if (!applicationId) return openAlert(t("opportunity.errors.notFound"));

    await updateApplication({
      id: applicationId,
      status,
    });

    const pushType: NotificationType | null =
      status === ApplicationStatus.Approved
        ? "application_approved"
        : status === ApplicationStatus.Denied
          ? "application_denied"
          : status === ApplicationStatus.Canceled
            ? "application_canceled"
            : null;

    if (pushType) {
      dispatchPush(client, { applicationId, type: pushType });
    }
  };

  const onApplicationManage = (status: ApplicationStatus) => () => {
    openAlert(
      t(`applications.submission.manage.popup.title.${status}`),
      t(`applications.submission.manage.popup.text.${status}`),
      () => manageApplication(status)
    );
  };

  return { onApplicationManage };
};


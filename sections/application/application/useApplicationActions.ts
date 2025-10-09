import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useActionSheet } from "@expo/react-native-action-sheet";
import { useCallback } from "react";

enum ApplicationActions {
  ViewDetails = 1,
}

export const useApplicationActions = (applicationId?: string) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { showActionSheetWithOptions } = useActionSheet();

  const handleAction = useCallback((index?: number) => {
    switch (index) {
      case ApplicationActions.ViewDetails:
        router.push(`/applications/${applicationId}`);
        break;
    }
  }, []);

  const open = () => {
    showActionSheetWithOptions(
      {
        options: [
          t("action.cancel"),
          t("applications.submission.actions.viewDetails"),
          t("applications.submission.actions.delete"),
        ],
        cancelButtonIndex: 0,
        destructiveButtonIndex: 2,
      },
      handleAction
    );
  };

  return { open };
};



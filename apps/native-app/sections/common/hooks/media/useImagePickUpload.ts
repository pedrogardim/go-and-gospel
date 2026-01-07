import { pickOrTakePicture } from "@/utils/media";
import { useFileUpload } from "./useFileUpload";
import { useActionSheet } from "@expo/react-native-action-sheet";
import { deleteFile } from "@/utils/s3";
import { useTranslation } from "react-i18next";
import { useApi } from "@/common/context/ApiContext";

const options = ["media.launchCamera", "media.fromGallery", "action.cancel"];

export const usePickImageUpload = () => {
  const { t } = useTranslation();
  const { isLoading, handleUpload } = useFileUpload();
  const { showActionSheetWithOptions } = useActionSheet();
  const { client } = useApi();

  const pickImage = async (prevImageUrl = "") => {
    try {
      const option = await showActionSheet();
      if (option === null) return;
      const file = await pickOrTakePicture(option);
      if (!file) return;
      const url = await handleUpload(file);
      if (prevImageUrl) await deleteFile(prevImageUrl, client);
      return url;
    } catch (err) {
      console.error(err);
    }
  };

  const showActionSheet = () =>
    new Promise<number | null>((ok) => {
      showActionSheetWithOptions(
        { options: options.map((opt) => t(opt)), cancelButtonIndex: 2 },
        (i) => ok(i !== 2 && i !== undefined ? i : null)
      );
    });

  return { isLoading, pickImage };
};

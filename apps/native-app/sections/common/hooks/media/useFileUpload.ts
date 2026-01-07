import { uploadFile, S3File } from "@/utils/s3";
import { useState } from "react";
import { useApi } from "@/common/context/ApiContext";

type UseFileUploadParams = {
  type: "";
};

export const useFileUpload = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { client } = useApi();

  const handleUpload = async (file: S3File) => {
    try {
      setIsLoading(true);
      // Pass authenticated client to uploadFile
      const url = await uploadFile(file, client);
      setIsLoading(false);
      return url;
    } catch (err) {
      console.error(err);
      setIsLoading(false);
    }
  };

  return { isLoading, handleUpload };
};

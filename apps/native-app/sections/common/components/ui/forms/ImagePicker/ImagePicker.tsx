import React from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import Text from "../../foundation/Text/Text";
import Icon, { MaterialIconType } from "../../foundation/Icon/Icon";
import UserPhoto from "../../structure/UserPhoto/UserPhoto";

import clsx from "clsx";
import { usePickImageUpload } from "@/common/hooks/media/useImagePickUpload";
import { Control, useController } from "react-hook-form";
import { deleteFile } from "@/utils/s3";
import { useApi } from "@/common/context/ApiContext";

export interface ImagePickerProps {
  image?: string;
  name?: string;
  icon?: MaterialIconType;
  helperText?: string | null;
  error?: boolean | null;
  disabled?: boolean;
  control?: Control<any, any>;
  className?: string;
  style?: object[];
  onImageUploaded?: (url: string) => Promise<void> | void;
}

const ImagePicker: React.FC<ImagePickerProps> = ({
  image,
  name,
  icon,
  helperText,
  error: globalError,
  disabled,
  control,
  style,
  onImageUploaded,
}) => {
  const { pickImage, isLoading } = usePickImageUpload();
  const { client } = useApi();
  const { field, fieldState, formState } = useController({
    control,
    defaultValue: "",
    name: name || "",
  });

  const { error: fieldError } = fieldState;
  const error = fieldError?.message || globalError;

  const handlePress = async () => {
    const url = await pickImage(field.value);
    if (url) {
      field.onChange(url);
      // Auto-save profile if callback provided (to avoid orphan files)
      if (onImageUploaded) {
        try {
          await onImageUploaded(url);
        } catch (err) {
          console.error("Error auto-saving profile after image upload:", err);
          // Don't throw - image is already uploaded and set in form
        }
      }
    }
  };

  const handleDelete = async () => {
    await deleteFile(field.value, client);
    field.onChange("");
  };

  return (
    <>
      <View className={clsx("w-1/2 max-w-[50%] aspect-square self-center shadow")} style={style}>
        {field.value ? (
          <UserPhoto
            source={{ uri: field.value }}
            onPress={handlePress}
            iconButton="delete"
            onButtonPress={handleDelete}
            disabled={disabled}
          />
        ) : (
          <TouchableOpacity
            testID="profile-photo"
            onPress={handlePress}
            className={clsx(
              "aspect-square w-full",
              "rounded-full",
              "overflow-hidden",
              "justify-center items-center",
              !field.value && "bg-gray-300",
              error && "text-red-500"
            )}
            disabled={disabled}
          >
            {icon && !isLoading && (
              <Icon
                name={icon}
                className={clsx("text-4xl text-gray-600", error && "text-red-500")}
              />
            )}
            {isLoading && <ActivityIndicator size={64} />}
          </TouchableOpacity>
        )}
      </View>
      {(helperText || error) && (
        <Text className={clsx("text-sm mt-1 text-center", error && "text-red-500")}>
          {helperText || error}
        </Text>
      )}
    </>
  );
};

export default ImagePicker;

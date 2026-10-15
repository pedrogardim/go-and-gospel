import React, { useEffect, useRef } from "react";
import { View, TouchableOpacity, Keyboard } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  BottomSheetScrollView,
  BottomSheetFooter,
} from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button, Input, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useSendApplication } from "../application/useSendApplication";
import {
  ApplicationSubmission,
  applicationSubmissionSchema,
} from "../domain/ApplicationSubmission";

interface ApplicationModalProps {
  open: boolean;
  opportunity: Opportunity | null;
  onClose: () => void;
}

export const ApplicationModal = ({ open, opportunity, onClose }: ApplicationModalProps) => {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const ref = useRef<BottomSheetModal>(null);

  const form = useForm<ApplicationSubmission>({
    resolver: zodResolver(applicationSubmissionSchema),
    defaultValues: {
      message: "",
    },
    mode: "onBlur",
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
    watch,
  } = form;

  const message = watch("message") || "";

  // Control bottom sheet open/close
  useEffect(() => {
    if (open) {
      ref.current?.present();
    } else {
      ref.current?.dismiss();
    }
  }, [open]);

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      reset({ message: "" });
    }
  }, [open, reset]);

  const { sendApplication } = useSendApplication({
    opportunity: opportunity || undefined,
    onSuccess: () => {
      onClose();
    },
    onError: (errorKey: string) => {
      // Set form error
      form.setError("message", { message: t(errorKey, errorKey) });
    },
  });

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const onSubmit: SubmitHandler<ApplicationSubmission> = async (data) => {
    if (!opportunity) {
      form.setError("message", {
        message: t("opportunity.errors.notFound", "Opportunity not found"),
      });
      return;
    }

    dismissKeyboard();

    try {
      // Message is completely optional - can send empty string
      await sendApplication({ message: (data.message || "").trim() });
    } catch (err) {
      // Error is handled by onError callback
      console.error("Error sending application:", err);
    }
  };

  const renderBackdrop = (props: any) => (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5}
      enableTouchThrough={false}
      pressBehavior="close"
    />
  );

  const renderFooter = (props: any) => (
    <BottomSheetFooter {...props} bottomInset={bottom}>
      <View className="px-6 pt-4 pb-4 bg-white border-t border-neutral-100">
        <View className="gap-3">
          <Button
            label={
              isSubmitting
                ? t("action.sending", "Enviando...")
                : t("applications.submission.actions.send", "Candidatar-se")
            }
            variant="primary"
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            testID="apply-submit"
            block
          />
          <View className="items-center">
            <Button
              label={t("applications.submission.actions.cancel", "Agora não")}
              variant="link"
              onPress={() => {
                dismissKeyboard();
                onClose();
              }}
              disabled={isSubmitting}
              block={false}
            />
          </View>
        </View>
      </View>
    </BottomSheetFooter>
  );

  if (!opportunity) {
    return null;
  }

  return (
    <BottomSheetModal
      ref={ref}
      name="application"
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      animateOnMount
      enablePanDownToClose
      snapPoints={["50%"]}
      onDismiss={onClose}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
    >
      <BottomSheetView className="flex-1">
        <BottomSheetScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 16, flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          nestedScrollEnabled={true}
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 pt-5 pb-4">
            <View className="flex-1 pr-4">
              <Text className="font-bold text-xl text-neutral-900 mb-1">
                {t("applications.submission.title", "Confirmar candidatura?")}
              </Text>
              <Text className="text-sm text-neutral-600 leading-5">
                {t(
                  "applications.submission.subtitle",
                  "A organização vai analisar e responder pelo app."
                )}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                dismissKeyboard();
                onClose();
              }}
              className="p-2 -mr-2"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel={t("action.close", "Fechar")}
            >
              <MaterialCommunityIcons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View className="px-6 pb-4">
            {/* Message Input - Optional */}
            <View className="mb-4">
              <Input
                type="textarea"
                name="message"
                control={control}
                label={t("applications.submission.messageLabel", "Mensagem (opcional)")}
                placeholder={t(
                  "applications.submission.messagePlaceholder",
                  "Se apresente em 1–2 linhas (opcional)"
                )}
                disabled={isSubmitting}
                maxLength={500}
                helperText={message.length > 0 ? `${message.length}/500` : null}
              />
            </View>
          </View>
        </BottomSheetScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default ApplicationModal;

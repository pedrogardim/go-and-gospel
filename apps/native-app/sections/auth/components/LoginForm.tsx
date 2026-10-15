import { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { SubmitHandler, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";

import { Button, Input, Text, Icon } from "@/components";
import {
  SendOtpFields,
  sendOtpSchema,
  VerifyOtpFields,
  verifyOtpSchema,
} from "@/auth/domain/EmailOtp";
import { useSendOtp, useVerifyOtp } from "@/auth/application/useEmailOtp";

type LoginStep = "email" | "code";

export const LoginForm = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [showSuccessFeedback, setShowSuccessFeedback] = useState(false);

  // Step 1: Send OTP
  const { error: sendError, mutate: sendOtp, isLoading: isSendingOtp } = useSendOtp();
  const { control: emailControl, handleSubmit: handleEmailSubmit } = useForm<SendOtpFields>({
    resolver: zodResolver(sendOtpSchema),
  });

  const onSendOtp: SubmitHandler<SendOtpFields> = (data) => {
    setEmail(data.email);
    setShowSuccessFeedback(false);
    sendOtp(data, {
      onSuccess: () => {
        setStep("code");
        setShowSuccessFeedback(true);
        setTimeout(() => setShowSuccessFeedback(false), 3000);
      },
    });
  };

  // Step 2: Verify OTP
  const { error: verifyError, mutate: verifyOtp, isLoading: isVerifyingOtp } = useVerifyOtp();
  const {
    control: codeControl,
    handleSubmit: handleCodeSubmit,
    reset: resetCodeForm,
  } = useForm<VerifyOtpFields>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: "",
      token: "",
    },
  });

  // Reset code form when email changes (when moving to code step)
  useEffect(() => {
    if (step === "code" && email) {
      resetCodeForm({
        email,
        token: "",
      });
    }
  }, [step, email, resetCodeForm]);

  const onVerifyOtp: SubmitHandler<VerifyOtpFields> = (data) => {
    setShowSuccessFeedback(false);
    verifyOtp({ email, token: data.token });
  };

  return (
    <View>
      {step === "email" ? (
        <>
          <Text className="text-sm text-gray-600 mb-6 leading-relaxed">
            {t("auth.emailOtp.instructions.email")}
          </Text>

          <View className="gap-y-2">
            <Input
              label={t("auth.fields.email")}
              name="email"
              inputMode="email"
              autoCapitalize="none"
              control={emailControl}
              error={!!sendError}
              placeholder="example@email.com"
            />
          </View>

          {!!sendError && (
            <Text className="text-red-500 my-4">
              {(sendError as any)?.message || t("error.unknown")}
            </Text>
          )}

          <Button
            className="mt-3"
            label={t("auth.emailOtp.sendCode")}
            testID="send-otp"
            onPress={handleEmailSubmit(onSendOtp)}
            disabled={isSendingOtp}
          />
        </>
      ) : (
        <>
          <View className="mb-4">
            <Text className="text-sm text-gray-600 mb-2">
              {t("auth.emailOtp.codeSentTo")} <Text className="font-semibold">{email}</Text>
            </Text>

            {showSuccessFeedback && (
              <View className="flex-row items-center gap-2 mt-2 bg-green-50 p-3 rounded-xl">
                <Icon name="check-circle" className="text-green-600 text-xl" />
                <Text className="text-sm text-green-700 font-medium flex-1">
                  {t("auth.emailOtp.feedback.codeSentSuccess")}
                </Text>
              </View>
            )}
          </View>

          <Text className="text-sm text-gray-600 mb-6 leading-relaxed">
            {t("auth.emailOtp.instructions.code")}
          </Text>

          <View className="gap-y-2 mb-4">
            <Input
              label={t("auth.emailOtp.enterCode")}
              name="token"
              inputMode="numeric"
              autoCapitalize="none"
              control={codeControl}
              error={!!verifyError}
              disabled={isVerifyingOtp}
              placeholder="000000"
              maxLength={6}
              testID="otp-code"
            />
          </View>

          {isVerifyingOtp && (
            <View className="flex-row items-center justify-center gap-2 my-4 bg-blue-50 p-3 rounded-xl">
              <ActivityIndicator size="small" color="#3B82F6" />
              <Text className="text-sm text-blue-700 font-medium">
                {t("auth.emailOtp.feedback.verifyingCode")}
              </Text>
            </View>
          )}

          {!!verifyError && !isVerifyingOtp && (
            <View className="flex-row items-center gap-2 my-4 bg-red-50 p-3 rounded-xl">
              <Icon name="alert-circle" className="text-red-600 text-xl" />
              <Text className="text-sm text-red-700 font-medium flex-1">
                {(verifyError as any)?.message || t("error.unknown")}
              </Text>
            </View>
          )}

          <View className="flex-row justify-center gap-4 mt-2">
            <Button
              label={t("auth.emailOtp.resendCode")}
              variant="text"
              testID="otp-resend"
              onPress={() => {
                setShowSuccessFeedback(false);
                sendOtp(
                  { email },
                  {
                    onSuccess: () => {
                      setShowSuccessFeedback(true);
                      setTimeout(() => setShowSuccessFeedback(false), 3000);
                    },
                  }
                );
              }}
              disabled={isSendingOtp || isVerifyingOtp}
            />

            <Button
              label={t("auth.emailOtp.changeEmail")}
              variant="text"
              testID="otp-change-email"
              onPress={() => {
                setStep("email");
                setShowSuccessFeedback(false);
              }}
              disabled={isVerifyingOtp}
            />
          </View>

          <Button
            className="mt-3"
            label={t("action.next")}
            testID="verify-otp"
            onPress={handleCodeSubmit(onVerifyOtp)}
            disabled={isVerifyingOtp}
          />
        </>
      )}
    </View>
  );
};

export default LoginForm;

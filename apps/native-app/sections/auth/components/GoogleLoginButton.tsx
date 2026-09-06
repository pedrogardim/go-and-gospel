import { useTranslation } from "react-i18next";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";

import { useApi } from "@/common/context/ApiContext";
import { Button } from "@/common/components";

export const GoogleLoginButton = ({ label }: { label?: string }) => {
  const { t } = useTranslation();
  const { client } = useApi();

  GoogleSignin.configure({
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  const handleGoogleSignIn = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      if (userInfo?.data?.idToken) {
        const { data, error } = await client.auth.signInWithIdToken({
          provider: "google",
          token: userInfo.data.idToken,
        });
      } else {
        throw new Error("no ID token present!");
      }
    } catch (error: any) {
      console.log(error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled the login flow
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // operation (e.g. sign in) is in progress already
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        // play services not available or outdated
      } else {
        // some other error happened
      }
    }
  };

  return (
    <Button
      icon="google"
      label={label ?? t("auth.messages.googleSignIn")}
      variant="primary"
      className="w-full"
      onPress={handleGoogleSignIn}
    />
  );
};

import { useTranslation } from "react-i18next";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";

import { useApi } from "@/common/context/ApiContext";
import { Button } from "@/common/components";

const GoogleLoginButtonInner = ({ label }: { label?: string }) => {
  const { t } = useTranslation();
  const { client } = useApi();

  const handleGoogleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // Obtener el ID token desde el tokenResponse
        const idToken = tokenResponse.access_token;

        if (idToken) {
          const { data, error } = await client.auth.signInWithIdToken({
            provider: "google",
            token: idToken,
          });

          if (error) {
            console.error("Error signing in:", error);
          }
        } else {
          throw new Error("no ID token present!");
        }
      } catch (error: any) {
        console.error("Google Sign-In Error:", error);
      }
    },
    onError: (error) => {
      console.error("Google Login Failed:", error);
    },
    flow: "implicit", // Usar flujo implícito para obtener el token directamente
  });

  return (
    <Button
      icon="google"
      label={label ?? t("auth.messages.googleSignIn")}
      variant="secondary"
      className="w-full bg-white border-neutral-300"
      onPress={() => handleGoogleSignIn()}
    />
  );
};

export const GoogleLoginButton = ({ label }: { label?: string }) => {
  const clientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  if (!clientId) {
    console.error("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not defined");
    return null;
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleLoginButtonInner label={label} />
    </GoogleOAuthProvider>
  );
};

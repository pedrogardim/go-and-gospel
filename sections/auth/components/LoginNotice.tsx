import { TouchableOpacity, View } from "react-native";
import * as Linking from "expo-linking";
import { useTranslation } from "react-i18next";
import clsx from "clsx";

import { Text } from "@/common/components";

const termsUrl = "https://goandgospel.com/terms";
const privacyUrl = "https://goandgospel.com/privacy";

export const LoginNotice = () => {
  const { t } = useTranslation();

  const sharedCn = "text-neutral-500 text-xs font-bold";

  return (
    <View className="mt-4 flex-row justify-center space-x-1 flex-wrap">
      <Text className={sharedCn}>{t("auth.notice.content")}</Text>
      <TouchableOpacity onPress={() => Linking.openURL(termsUrl)}>
        <Text className={clsx("underline", sharedCn)}>{t("auth.notice.terms")}</Text>
      </TouchableOpacity>
      <Text className={sharedCn}>{t("auth.notice.and")}</Text>
      <TouchableOpacity onPress={() => Linking.openURL(privacyUrl)}>
        <Text className={clsx("underline", sharedCn)}>{t("auth.notice.privacy")}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginNotice;

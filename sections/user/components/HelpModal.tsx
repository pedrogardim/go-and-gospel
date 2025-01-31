import React, { useEffect, useRef } from "react";
import { View } from "react-native";
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Icon, Image, MaterialIconType, Text } from "@/components";
import { useRouter } from "expo-router";
import { useAsyncStorage } from "@react-native-async-storage/async-storage";
import { Flags, FlagValues } from "@/common/interface/flags";
import { navigationOptions } from "@/navigation/domain/NavigationOptions";
import { useUserStore } from "@/user/store/useUserStore";

type HelpModalProps = {
  open: boolean;
  setOpen: () => void;
  onClose: () => void;
};

export const HelpModal = ({ open, onClose, setOpen }: HelpModalProps) => {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const ref = useRef<BottomSheetModal>(null);
  const router = useRouter();
  const shownHelp = useAsyncStorage(Flags.HasShownHelp);
  const { user } = useUserStore();

  const onLogin = () => {
    router.push("/onboarding/auth/login");
    onClose();
  };

  const openIfNotShown = async () => {
    const item = await shownHelp.getItem();
    if (item !== FlagValues.True) {
      setOpen();
      shownHelp.setItem(FlagValues.True);
    }
  };

  useEffect(() => {
    openIfNotShown();
    return () => {
      onClose();
    };
  }, []);

  useEffect(() => {
    open ? ref.current?.present() : ref.current?.dismiss();
  }, [open]);

  return (
    <BottomSheetModal
      ref={ref}
      name="auth"
      backdropComponent={(props) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
      )}
      animateOnMount
      enablePanDownToClose={!!user.id}
      enableDynamicSizing={false}
      snapPoints={["85%"]}
      onDismiss={onClose}
    >
      <BottomSheetScrollView
        className="items-center"
        contentContainerStyle={{ paddingBottom: bottom + 32 }}
      >
        <View className="px-4 gap-y-4">
          <Text className="font-bold text-2xl">{t("auth.modal.title")}</Text>
          <Image
            source={require("@/assets/images/illustration/explore.png")}
            className="aspect-[2] mt-8 w-[80%] mx-auto"
            resizeMode="contain"
          />
          <Text className="font-bold text-center">{t("onboarding.modal.subtitle")}</Text>
          <Text className="">{t("onboarding.modal.description")}</Text>
          {navigationOptions.map((item) => (
            <View key={item.key} className="">
              <View className="flex-row items-center mt-2 mb-1" key={item.key}>
                <Icon
                  name={item.icon.replace("-outline", "") as MaterialIconType}
                  className="mr-1 text-neutral-600 text-base"
                />
                <Text className="flex-1 font-bold text-lg text-neutral-600">
                  {t(`onboarding.modal.sections.${item.key}.title`)}
                </Text>
              </View>
              <Text className="flex-1">
                {t(`onboarding.modal.sections.${item.key}.description`)}
              </Text>
            </View>
          ))}
          <View className="items-center mt-2 mb-1 gap-y-2">
            <Text className="font-bold text-neutral-600 text-center">
              {t(`onboarding.modal.footer.message`)}
            </Text>
            <Text className="font-bold text-neutral-600">{t(`onboarding.modal.footer.verse`)}</Text>
          </View>
          {!user.id && (
            <>
              <Button
                label={t("onboarding.modal.footer.cta")}
                className="mt-4"
                onPress={onClose}
                variant="secondary"
              />
              <Button label={t("auth.modal.button")} className="my-4" onPress={onLogin} />
            </>
          )}
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

export default HelpModal;

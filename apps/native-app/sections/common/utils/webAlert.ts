import { Alert, Platform } from "react-native";

if (Platform.OS === "web") {
  Alert.alert = (title: string, message?: string, buttons?: { text?: string; style?: string; onPress?: () => void }[]) => {
    const confirmButton = buttons?.find((button) => button.style !== "cancel") || buttons?.[1];
    const cancelButton = buttons?.find((button) => button.style === "cancel");
    const text = [title, message].filter(Boolean).join("\n");
    if (window.confirm(text)) {
      confirmButton?.onPress?.();
    } else {
      cancelButton?.onPress?.();
    }
  };
}

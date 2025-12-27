import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";
import { TouchableOpacity, Image } from "react-native";

// Enable className support for TouchableOpacity in NativeWind v4
cssInterop(TouchableOpacity, {
  className: "style",
});

cssInterop(LinearGradient, {
  className: "style",
});

// Configure Image to support className - required for web compatibility
// Without this, Image components will use their natural dimensions as inline styles
cssInterop(Image, {
  className: "style",
});

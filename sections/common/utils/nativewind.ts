import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";
import { TouchableOpacity } from "react-native";

// Enable className support for TouchableOpacity in NativeWind v4
cssInterop(TouchableOpacity, {
  className: "style",
});

cssInterop(LinearGradient, {
  className: "style",
});

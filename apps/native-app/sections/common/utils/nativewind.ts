import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";
import { TouchableOpacity, Image, Pressable, View } from "react-native";

// Enable className support for TouchableOpacity in NativeWind v4
cssInterop(TouchableOpacity, {
  className: "style",
});

// Enable className support for Pressable in NativeWind v4
// This prevents navigation context errors when using className on Pressable
cssInterop(Pressable, {
  className: "style",
});

// Explicitly configure View to use className (though it should work by default)
// This ensures proper handling and prevents navigation context errors
cssInterop(View, {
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

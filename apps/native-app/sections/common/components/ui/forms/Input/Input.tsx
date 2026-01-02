import React, { useState, useMemo } from "react";
import { View, TextInput, InputModeOptions, Platform, TextInputProps } from "react-native";
import { Control, useController } from "react-hook-form";
import clsx from "clsx";

import Text from "../../foundation/Text/Text";
import Icon, { MaterialIconType } from "../../foundation/Icon/Icon";

export type InputProps = Omit<TextInputProps, "onChange"> & {
  type?: "text" | "textarea";
  label?: string;
  value?: string;
  name?: string;
  onChange?: (text: string | number) => void;
  placeholder?: string | null;
  maxLength?: number;
  inputMode?: InputModeOptions;
  disabled?: boolean;
  helperText?: string | null;
  icon?: MaterialIconType;
  onLayout?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  isValid?: boolean;
  error?: boolean;
  control?: Control<any, any>;
  className?: string;
  style?: object[];
};

const Input: React.FC<InputProps> = ({
  type = "text",
  label,
  value,
  name,
  onChange,
  disabled,
  helperText,
  icon,
  onLayout,
  onFocus,
  onBlur,
  error: globalError,
  control,
  style,
  className,
  inputMode,
  ...props
}) => {
  const [textInputHeight, setTextInputHeight] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  const { field, fieldState, formState } =
    control && name
      ? useController({
          control,
          defaultValue: "",
          name,
        })
      : {
          field: { value, onChange: onChange as (text: string | number) => void, onBlur: () => {} },
          fieldState: {},
          formState: {},
        };

  const { error: fieldError, isDirty, invalid, isTouched } = fieldState;
  const error = fieldError?.message || globalError;
  const valid = formState.isSubmitted && isDirty && !invalid && !error;

  const onChangeText = (text: string) => {
    const value =
      props.keyboardType === "numeric" && text ? Number(text.replaceAll(/\D/g, "")) : text;
    field.onChange(value);
    onChange && onChange(value);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus && onFocus();
  };

  const handleBlur = () => {
    setIsFocused(false);
    field.onBlur();
    onBlur && onBlur();
  };

  const labelClasses = useMemo(
    () =>
      clsx("text-xs mb-1 font-medium", {
        "text-gray-500": !error && !valid,
        "text-green-600": valid,
        "text-red-500": error,
      }),
    [error, valid]
  );

  const containerClasses = useMemo(
    () =>
      clsx(
        // Base styles
        "flex-row items-center border",

        // Border colors
        {
          "border-gray-200": disabled && !error,
          "border-gray-400": !disabled && !error && !valid && !isFocused,
          "border-primary": isFocused && !valid && !error,
          "border-green-600": valid && !error,
          "border-red-500": error,
        },

        // Background colors
        {
          "bg-gray-200": disabled,
          "bg-white": !disabled,
        },

        // Textarea specific styles
        {
          "h-28 items-start max-h-32 rounded-xl": type === "textarea",
          "rounded-xl": type !== "textarea",
        }
      ),
    [disabled, error, valid, isFocused, type]
  );

  const inputClasses = useMemo(
    () =>
      clsx(
        // Base styles
        "font-medium py-3 px-4 w-full",

        // Icon padding
        {
          "pl-10": icon,
        },

        // Text colors
        {
          "text-gray-900": !disabled && !error && !valid,
          "text-gray-500": disabled,
          "text-green-600": valid,
          "text-red-600": error,
        },

        // Textarea specific
        {
          "h-full": type === "textarea",
        }
      ),
    [icon, disabled, error, valid, type]
  );

  const helperTextClasses = useMemo(
    () =>
      clsx("mt-1 text-xs", {
        "text-gray-500": !error,
        "text-red-500": error,
      }),
    [error]
  );

  // Determine inputMode for iOS
  const finalInputMode = inputMode || (type === "textarea" ? "text" : undefined);

  return (
    <View style={style} className={className}>
      {label && <Text className={labelClasses}>{label}</Text>}

      <View className={containerClasses}>
        {icon && <Icon name={icon as any} className="absolute left-3 text-gray-500" />}
        <TextInput
          className={inputClasses}
          onChangeText={onChangeText}
          value={field.value != null ? String(field.value) : ""}
          multiline={type === "textarea"}
          numberOfLines={type === "textarea" ? 4 : undefined}
          placeholderTextColor="#9CA3AF"
          underlineColorAndroid="transparent"
          autoCorrect={false}
          spellCheck={false}
          editable={!disabled}
          // iOS keyboard configuration
          {...(finalInputMode ? { inputMode: finalInputMode } : {})}
          {...(type === "textarea" ? { textContentType: undefined } : {})}
          blurOnSubmit={type !== "textarea"}
          returnKeyType={type === "textarea" ? "default" : "done"}
          // Prevent iOS keyboard session errors
          keyboardAppearance="default"
          enablesReturnKeyAutomatically={false}
          clearButtonMode="never"
          onLayout={(event) => {
            if (textInputHeight === 0) {
              setTextInputHeight(event.nativeEvent.layout.height);
            }
            onLayout && onLayout();
          }}
          onContentSizeChange={(event) => {
            if (type === "textarea") {
              setTextInputHeight(event.nativeEvent.contentSize.height);
            }
          }}
          style={
            // Android textarea height workaround
            Platform.OS === "android" && type === "textarea"
              ? { height: textInputHeight || 112 }
              : undefined
          }
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
      </View>

      {(helperText || fieldError?.message) && (
        <Text className={helperTextClasses}>{helperText || fieldError?.message}</Text>
      )}
    </View>
  );
};

export default Input;

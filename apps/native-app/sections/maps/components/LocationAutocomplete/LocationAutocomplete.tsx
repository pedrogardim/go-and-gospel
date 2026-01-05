import React, { useEffect, useState, useRef } from "react";
import { View, TouchableOpacity, ScrollView } from "react-native";
import { useQuery } from "react-query";
import { Control, useController } from "react-hook-form";
import { Input, Text } from "@/components";
import { autoComplete, getPlaceDetails, AutoCompleteResult } from "@/maps/interface/mapsApi";
import clsx from "clsx";

export interface LocationAutocompleteProps {
  name: string;
  control: Control<any, any>;
  label?: string;
  placeholder?: string;
  className?: string;
}

export type LocationValue = {
  locationName: string;
  city?: string;
  state?: string;
  country?: string;
  latitude: number;
  longitude: number;
};

const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  name,
  control,
  label,
  placeholder,
  className,
}) => {
  const { field, fieldState } = useController({ control, name });
  const location = field.value as LocationValue;
  const [searchValue, setSearchValue] = useState(location?.locationName || "");
  const [showOptions, setShowOptions] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  // Sync searchValue with location value when it changes (e.g., form initialization)
  useEffect(() => {
    if (location?.locationName && !showOptions) {
      setSearchValue(location.locationName);
    }
  }, [location?.locationName]);

  const { data: autoCompleteOptions, refetch: triggerAutoCompleteFetch } = useQuery({
    queryKey: ["autoComplete", searchValue],
    queryFn: () => autoComplete(searchValue),
    enabled: false,
  });

  const onLocationPress = async ({ place_id, description }: AutoCompleteResult) => {
    setIsSelecting(true);
    setShowOptions(false); // Close options immediately

    try {
      const placeInfo = await getPlaceDetails(place_id);
      const coords = placeInfo.geometry.location;

      // Extract city, state, and country from address components
      const addressComponents = placeInfo.address_components || [];
      const city =
        addressComponents.find(
          (c: any) =>
            c.types.includes("locality") || c.types.includes("administrative_area_level_2")
        )?.long_name || "";
      const state =
        addressComponents.find((c: any) => c.types.includes("administrative_area_level_1"))
          ?.long_name || "";
      const country =
        addressComponents.find((c: any) => c.types.includes("country"))?.short_name || "";

      field.onChange({
        locationName: description,
        city,
        state,
        country,
        latitude: coords.lat,
        longitude: coords.lng,
      });

      setSearchValue("");
    } finally {
      setIsSelecting(false);
    }
  };

  const handleFocus = () => {
    setShowOptions(true);
    // If there's a saved location, allow editing it
    if (location?.locationName) {
      setSearchValue(location.locationName);
    }
  };

  const handleChangeText = (text: string) => {
    setSearchValue(text);
    setShowOptions(true);
  };

  // Debounce the search value
  useEffect(() => {
    if (searchValue.length >= 3) {
      const timeout = setTimeout(triggerAutoCompleteFetch, 500);
      return () => clearTimeout(timeout);
    }
  }, [searchValue]);

  const displayValue = searchValue || location?.locationName || "";
  const errorMessage = fieldState.error?.message;

  return (
    <View className={className}>
      <Input
        label={label}
        value={displayValue}
        onChangeText={handleChangeText}
        onFocus={handleFocus}
        placeholder={placeholder}
        error={!!errorMessage}
        helperText={errorMessage}
        editable={!isSelecting}
      />

      {showOptions && !isSelecting && !!autoCompleteOptions?.length && (
        <ScrollView
          className="rounded-lg bg-white px-4 border border-neutral-300 mt-2 shadow-sm max-h-60"
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
        >
          {autoCompleteOptions.slice(0, 4).map((option, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => onLocationPress(option)}
              activeOpacity={0.7}
            >
              <View
                className={clsx(
                  "py-3",
                  index < Math.min(autoCompleteOptions.length, 4) - 1 &&
                    "border-b border-neutral-200"
                )}
              >
                <Text numberOfLines={1} className="text-neutral-700">
                  {option.description}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default LocationAutocomplete;

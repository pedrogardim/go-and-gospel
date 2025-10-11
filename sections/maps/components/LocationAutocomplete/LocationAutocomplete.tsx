import React, { useEffect, useState } from "react";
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
  const [searchValue, setSearchValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const location = field.value as LocationValue;

  const { data: autoCompleteOptions, refetch: triggerAutoCompleteFetch } = useQuery({
    queryKey: ["autoComplete", searchValue],
    queryFn: () => autoComplete(searchValue),
    enabled: false,
  });

  const onLocationPress = async ({ place_id, description }: AutoCompleteResult) => {
    setIsSelecting(true);
    const placeInfo = await getPlaceDetails(place_id);
    const coords = placeInfo.geometry.location;

    // Extract city, state, and country from address components
    const addressComponents = placeInfo.address_components || [];
    const city =
      addressComponents.find(
        (c: any) => c.types.includes("locality") || c.types.includes("administrative_area_level_2")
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
    setIsFocused(false);
    setIsSelecting(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
    // If there's a saved location, allow editing it
    if (location?.locationName) {
      setSearchValue(location.locationName);
    }
  };

  const handleBlur = () => {
    setTimeout(() => {
      // Don't blur if we're in the middle of selecting
      if (!isSelecting) {
        setIsFocused(false);
        // If no location was selected and search was canceled, clear search
        if (!location?.locationName) {
          setSearchValue("");
        }
      }
    }, 200);
  };

  // Debounce the search value
  useEffect(() => {
    if (searchValue.length >= 3) {
      const timeout = setTimeout(triggerAutoCompleteFetch, 500);
      return () => clearTimeout(timeout);
    }
  }, [searchValue]);

  const displayValue = location?.locationName || "";
  const errorMessage = fieldState.error?.message;

  return (
    <View className={className}>
      <Input
        label={label}
        value={isFocused ? searchValue : displayValue}
        onChangeText={setSearchValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        error={!!errorMessage}
        helperText={errorMessage}
        editable={!isSelecting}
      />

      {isFocused && !isSelecting && !!autoCompleteOptions?.length && (
        <View className="rounded-lg bg-white px-4 border border-neutral-300 mt-2 shadow-sm">
          {autoCompleteOptions.slice(0, 4).map((option, index) => (
            <TouchableOpacity key={index} onPress={() => onLocationPress(option)}>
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
        </View>
      )}
    </View>
  );
};

export default LocationAutocomplete;

import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Modal, ScrollView, TouchableOpacity, View } from "react-native";
import clsx from "clsx";
import { Control, useController } from "react-hook-form";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import { useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Container, Icon, IconButton, Input, Text } from "@/components";
import { autoComplete, AutoCompleteResult, getPlaceDetails } from "@/maps/interface/mapsApi";

export interface MapPickerProps {
  open?: boolean;
  onClose?: () => void;
  name: string;
  control: Control<any, any>;
  className?: string;
  style?: object[];
}

export type MapPickerValue = {
  latitude: number;
  longitude: number;
  locationName: string;
};

interface MapComponentProps {
  location: MapPickerValue | null;
}

const MapComponent: React.FC<MapComponentProps> = ({ location }) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    if (mapRef.current && location) {
      const position = { lat: location.latitude, lng: location.longitude };

      // Actualizar posición del mapa
      mapRef.current.panTo(position);
      mapRef.current.setZoom(15);

      // Actualizar o crear marcador
      if (markerRef.current) {
        markerRef.current.setPosition(position);
      } else {
        markerRef.current = new google.maps.Marker({
          position,
          map: mapRef.current,
        });
      }
    }
  }, [location]);

  return (
    <div
      ref={(el) => {
        if (el && !mapRef.current) {
          mapRef.current = new google.maps.Map(el, {
            center: location
              ? { lat: location.latitude, lng: location.longitude }
              : { lat: 0, lng: 0 },
            zoom: location ? 15 : 2,
            disableDefaultUI: true,
            zoomControl: false,
            mapTypeControl: false,
            scaleControl: false,
            streetViewControl: false,
            rotateControl: false,
            fullscreenControl: false,
          });

          if (location) {
            markerRef.current = new google.maps.Marker({
              position: { lat: location.latitude, lng: location.longitude },
              map: mapRef.current,
            });
          }
        }
      }}
      style={{ width: "100%", height: "100%" }}
    />
  );
};

const MapPicker: React.FC<MapPickerProps> = ({ open, onClose, name, control, style }) => {
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const { field } = control ? useController({ control, name }) : { field: null };
  const [searchValue, setSearchValue] = useState("");
  const location = field?.value as MapPickerValue;

  const { data: autoCompleteOptions, refetch: triggerAutoCompleteFetch } = useQuery({
    queryKey: ["autoComplete", searchValue],
    queryFn: () => autoComplete(searchValue),
    enabled: false,
  });

  const onLocationPress = async ({ place_id, description }: AutoCompleteResult) => {
    const placeInfo = await getPlaceDetails(place_id);
    const coords = placeInfo.geometry.location;
    field?.onChange({
      latitude: coords.lat,
      longitude: coords.lng,
      locationName: description,
      country:
        placeInfo.address_components?.find(
          (c: { long_name: string; short_name: string; types: string[] }) =>
            c.types.includes("country")
        )?.short_name || "",
    });
    setSearchValue("");
  };

  // Debounce the search value
  useEffect(() => {
    const timeout = setTimeout(triggerAutoCompleteFetch, 500);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  // Avoid items overflow
  const maxHeight = Dimensions.get("window").height - 256 - 240 - top - bottom;

  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    console.error("EXPO_PUBLIC_GOOGLE_MAPS_API_KEY is not defined");
  }

  const renderMap = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return (
          <View className="flex-1 bg-neutral-100 items-center justify-center">
            <Icon name="loading" className="text-neutral-400 text-4xl" />
          </View>
        );
      case Status.FAILURE:
        return (
          <View className="flex-1 bg-neutral-100 items-center justify-center">
            <Icon name="map-marker-off" className="text-neutral-400 text-4xl" />
            <Text className="text-neutral-500 mt-2">Map not available</Text>
          </View>
        );
      case Status.SUCCESS:
        return <MapComponent location={location} />;
    }
  };

  return (
    <Modal animationType="slide" visible={open}>
      <Container
        className="bg-white flex-1"
        keyboardAware
        scroll
        style={[{ marginTop: top, marginBottom: bottom }]}
      >
        <IconButton
          icon="close"
          className="absolute right-4 top-4 z-10"
          variant="primary"
          onPress={onClose}
        />
        <View className="flex-1">
          <Text className="font-bold text-3xl mb-10">{t(`mission.creation.titles.location`)}</Text>
          <View className="rounded-2xl overflow-hidden" style={{ height: 256 }}>
            {apiKey ? (
              <Wrapper apiKey={apiKey} render={renderMap} />
            ) : (
              <View className="flex-1 bg-neutral-100 items-center justify-center">
                <Icon name="map-marker-off" className="text-neutral-400 text-4xl" />
                <Text className="text-neutral-500 mt-2">Map not available</Text>
              </View>
            )}
          </View>
          <View className="mt-4 z-10">
            <View className="flex-row justify-center gap-x-1">
              <Icon name="map-marker-check" className="text-neutral-600" />
              <Text className="text-center mb-3 text-base font-semibold" numberOfLines={1}>
                {location?.locationName || t("maps.picker.helper")}
              </Text>
            </View>
            <Input
              onChangeText={setSearchValue}
              value={searchValue}
              placeholder={t("maps.picker.search")}
            />
            <View className="mt-2">
              {!!autoCompleteOptions?.length && (
                <ScrollView
                  className="rounded-lg bg-white px-4 border border-neutral-300 absolute w-full"
                  style={{ maxHeight }}
                >
                  {autoCompleteOptions?.map((option, index) => (
                    <TouchableOpacity
                      className={clsx(
                        "py-3",
                        index < autoCompleteOptions.length - 1 && "border-b border-neutral-200"
                      )}
                      key={index}
                      onPress={() => onLocationPress(option)}
                    >
                      <Text>{option.description}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>
          <Button label={t("maps.picker.confirm")} className="mt-auto" onPress={onClose} />
        </View>
      </Container>
    </Modal>
  );
};

export default MapPicker;

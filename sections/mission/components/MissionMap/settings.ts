import { mapStyle } from "@/maps/domain/MapStyle";
import { PROVIDER_GOOGLE, MapViewProps } from "react-native-maps";
import { indigo } from "tailwindcss/colors";

interface MapSettings extends MapViewProps {}

export const mapSettings: MapSettings = {
  // initialRegion: {
  //   latitude: 39.46975,
  //   longitude: -0.37739,
  //   latitudeDelta: 0.0922,
  //   longitudeDelta: 0.0421,
  // },
  provider: PROVIDER_GOOGLE,
  userInterfaceStyle: "light",
  showsUserLocation: true,
  showsCompass: false,
  showsMyLocationButton: false,
  customMapStyle: mapStyle,
};

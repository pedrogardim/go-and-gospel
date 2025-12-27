import * as Location from "expo-location";
import { Platform } from "react-native";

export const getLocation = async (): Promise<{ latitude: number; longitude: number } | null> => {
  try {
    // En web, los permisos se manejan de manera diferente
    if (Platform.OS === "web") {
      // Verificar si el navegador soporta geolocalización
      if (!navigator.geolocation) {
        console.log("Geolocation is not supported by this browser");
        return;
      }

      // Usar la API nativa del navegador para web
      return new Promise<{ latitude: number; longitude: number } | null>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (error) => {
            console.log("Permission to access location was denied:", error.message);
            resolve(null);
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          }
        );
      });
    }

    // Para móvil, usar expo-location
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      console.log("Permission to access location was denied");
      return null;
    }

    let location = await Location.getCurrentPositionAsync({});
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.log("Error getting location:", error);
    return null;
  }
};

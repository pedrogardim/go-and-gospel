import { useState, useEffect } from "react";
import { getLocation } from "@/maps/utils/location";

const CURITIBA_FALLBACK = {
  lat: -25.428954,
  long: -49.273178,
};

export const useGeolocation = () => {
  const [location, setLocation] = useState<{ lat: number; long: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        setLoading(true);
        const loc = await getLocation();

        if (loc && typeof loc === "object" && "latitude" in loc && "longitude" in loc) {
          setLocation({
            lat: loc.latitude,
            long: loc.longitude,
          });
        } else {
          // Fallback to Curitiba if location is not available
          setLocation(CURITIBA_FALLBACK);
        }
      } catch (err) {
        console.error("Error getting location:", err);
        setError("Failed to get location");
        // Fallback to Curitiba on error
        setLocation(CURITIBA_FALLBACK);
      } finally {
        setLoading(false);
      }
    };

    fetchLocation();
  }, []);

  return { location, loading, error };
};

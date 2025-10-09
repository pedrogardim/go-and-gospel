import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import Supercluster from "supercluster";

import { Opportunity } from "@/opportunity/domain/Opportunity";
import { Icon, Text } from "@/components";

interface OpportunityMapProps {
  opportunities: Opportunity[];
  focused?: string | null;
  onMarkerPress?: (opportunity: Opportunity) => void;
  onMapPress?: () => void;
  userLocation?: { latitude: number; longitude: number };
}

interface MapComponentProps extends OpportunityMapProps {}

const MapComponent: React.FC<MapComponentProps> = ({
  opportunities,
  focused,
  onMarkerPress,
  onMapPress,
  userLocation,
}) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const clusterIndex = useRef(
    new Supercluster({
      radius: 60,
      maxZoom: 16,
    })
  );

  // Initialize map
  useEffect(() => {
    const mapElement = document.getElementById("opportunity-map");
    if (mapElement && !mapRef.current) {
      mapRef.current = new google.maps.Map(mapElement, {
        center: userLocation
          ? { lat: userLocation.latitude, lng: userLocation.longitude }
          : { lat: 0, lng: 0 },
        zoom: userLocation ? 12 : 2,
        zoomControl: true,
        mapTypeControl: false,
        scaleControl: false,
        streetViewControl: false,
        rotateControl: false,
        fullscreenControl: true,
      });

      // Add click listener to map
      if (onMapPress) {
        mapRef.current.addListener("click", onMapPress);
      }
    }
  }, []);

  // Update map center when userLocation changes
  useEffect(() => {
    if (mapRef.current && userLocation) {
      mapRef.current.panTo({
        lat: userLocation.latitude,
        lng: userLocation.longitude,
      });
      mapRef.current.setZoom(12);
    }
  }, [userLocation]);

  // Update map center when focused changes
  useEffect(() => {
    if (mapRef.current && focused) {
      const opportunity = opportunities.find((o) => o.id === focused);
      if (opportunity && opportunity.lat && opportunity.long) {
        mapRef.current.panTo({
          lat: opportunity.lat,
          lng: opportunity.long,
        });
        mapRef.current.setZoom(15);
      }
    }
  }, [focused, opportunities]);

  // Update markers and clusters
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // Prepare points for clustering
    const points = opportunities
      .filter((o) => o.lat && o.long)
      .map((o) => ({
        type: "Feature" as const,
        properties: { ...o, cluster: false },
        geometry: {
          type: "Point" as const,
          coordinates: [o.long!, o.lat!],
        },
      }));

    clusterIndex.current.load(points);

    // Get current bounds and zoom
    const bounds = mapRef.current.getBounds();
    const zoom = mapRef.current.getZoom();

    if (bounds && zoom) {
      const clusters = clusterIndex.current.getClusters(
        [
          bounds.getSouthWest().lng(),
          bounds.getSouthWest().lat(),
          bounds.getNorthEast().lng(),
          bounds.getNorthEast().lat(),
        ],
        Math.floor(zoom)
      );

      // Create markers for clusters and individual opportunities
      clusters.forEach((cluster) => {
        const [lng, lat] = cluster.geometry.coordinates;
        const isCluster = cluster.properties.cluster;

        if (isCluster) {
          // Create cluster marker
          const clusterMarker = new google.maps.Marker({
            position: { lat, lng },
            map: mapRef.current,
            icon: {
              url: `data:image/svg+xml,${encodeURIComponent(`
                <svg width="50" height="50" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="25" cy="25" r="20" fill="#2563eb" opacity="0.8"/>
                  <text x="25" y="30" text-anchor="middle" fill="white" font-size="14" font-weight="bold">
                    ${cluster.properties.point_count}
                  </text>
                </svg>
              `)}`,
              scaledSize: new google.maps.Size(50, 50),
              anchor: new google.maps.Point(25, 25),
            },
          });

          clusterMarker.addListener("click", () => {
            if (mapRef.current) {
              mapRef.current.panTo({ lat, lng });
              mapRef.current.setZoom((mapRef.current.getZoom() || 12) + 2);
            }
          });

          markersRef.current.push(clusterMarker);
        } else {
          // Create individual opportunity marker
          const opportunity = cluster.properties as unknown as Opportunity;
          const isFocused = focused === opportunity.id;

          const marker = new google.maps.Marker({
            position: { lat, lng },
            map: mapRef.current,
            icon: {
              url: `data:image/svg+xml,${encodeURIComponent(`
                <svg width="40" height="50" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 0C10 0 2 8 2 18c0 10 18 32 18 32s18-22 18-32c0-10-8-18-18-18z" 
                    fill="${isFocused ? "#3b82f6" : "#ef4444"}" 
                    transform="scale(${isFocused ? 1.25 : 1})"/>
                  <circle cx="20" cy="18" r="6" fill="white"/>
                </svg>
              `)}`,
              scaledSize: new google.maps.Size(isFocused ? 50 : 40, isFocused ? 62.5 : 50),
              anchor: new google.maps.Point(20, 50),
            },
            zIndex: isFocused ? 1000 : 1,
          });

          marker.addListener("click", () => {
            onMarkerPress?.(opportunity);
          });

          markersRef.current.push(marker);
        }
      });
    }

    // Add idle listener to update clusters on map move
    const idleListener = mapRef.current.addListener("idle", () => {
      const bounds = mapRef.current?.getBounds();
      const zoom = mapRef.current?.getZoom();

      if (bounds && zoom) {
        // Clear and recreate markers
        markersRef.current.forEach((marker) => marker.setMap(null));
        markersRef.current = [];

        const clusters = clusterIndex.current.getClusters(
          [
            bounds.getSouthWest().lng(),
            bounds.getSouthWest().lat(),
            bounds.getNorthEast().lng(),
            bounds.getNorthEast().lat(),
          ],
          Math.floor(zoom)
        );

        clusters.forEach((cluster) => {
          const [lng, lat] = cluster.geometry.coordinates;
          const isCluster = cluster.properties.cluster;

          if (isCluster) {
            const clusterMarker = new google.maps.Marker({
              position: { lat, lng },
              map: mapRef.current,
              icon: {
                url: `data:image/svg+xml,${encodeURIComponent(`
                  <svg width="50" height="50" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="25" cy="25" r="20" fill="#2563eb" opacity="0.8"/>
                    <text x="25" y="30" text-anchor="middle" fill="white" font-size="14" font-weight="bold">
                      ${cluster.properties.point_count}
                    </text>
                  </svg>
                `)}`,
                scaledSize: new google.maps.Size(50, 50),
                anchor: new google.maps.Point(25, 25),
              },
            });

            clusterMarker.addListener("click", () => {
              if (mapRef.current) {
                mapRef.current.panTo({ lat, lng });
                mapRef.current.setZoom((mapRef.current.getZoom() || 12) + 2);
              }
            });

            markersRef.current.push(clusterMarker);
          } else {
            const opportunity = cluster.properties as unknown as Opportunity;
            const isFocused = focused === opportunity.id;

            const marker = new google.maps.Marker({
              position: { lat, lng },
              map: mapRef.current,
              icon: {
                url: `data:image/svg+xml,${encodeURIComponent(`
                  <svg width="40" height="50" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 0C10 0 2 8 2 18c0 10 18 32 18 32s18-22 18-32c0-10-8-18-18-18z" 
                      fill="${isFocused ? "#3b82f6" : "#ef4444"}" 
                      transform="scale(${isFocused ? 1.25 : 1})"/>
                    <circle cx="20" cy="18" r="6" fill="white"/>
                  </svg>
                `)}`,
                scaledSize: new google.maps.Size(isFocused ? 50 : 40, isFocused ? 62.5 : 50),
                anchor: new google.maps.Point(20, 50),
              },
              zIndex: isFocused ? 1000 : 1,
            });

            marker.addListener("click", () => {
              onMarkerPress?.(opportunity);
            });

            markersRef.current.push(marker);
          }
        });
      }
    });

    return () => {
      google.maps.event.removeListener(idleListener);
    };
  }, [opportunities, focused, onMarkerPress]);

  return <div id="opportunity-map" style={{ width: "100%", height: "100%" }} />;
};

const render = (status: Status) => {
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
      return <MapComponent {...({} as MapComponentProps)} />;
  }
};

const OpportunityMap: React.FC<OpportunityMapProps> = (props) => {
  return (
    <View style={{ flex: 1 }}>
      <Wrapper
        apiKey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""}
        render={render}
        libraries={["places"]}
      >
        <MapComponent {...props} />
      </Wrapper>
    </View>
  );
};

export default OpportunityMap;

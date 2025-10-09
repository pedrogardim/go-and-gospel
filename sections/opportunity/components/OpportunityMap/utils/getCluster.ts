import Supercluster from "supercluster";
import { Region } from "react-native-maps";
import { Opportunity } from "@/opportunity/domain/Opportunity";

let clusterIndex: Supercluster | null = null;

export const getCluster = (opportunities: Opportunity[], region: Region) => {
  const points = opportunities
    .filter((o) => o.lat && o.long)
    .map((o) => ({
      type: "Feature" as const,
      properties: o,
      geometry: {
        type: "Point" as const,
        coordinates: [o.long!, o.lat!],
      },
    }));

  if (!clusterIndex) {
    clusterIndex = new Supercluster({
      radius: 60,
      maxZoom: 16,
    });
  }

  clusterIndex.load(points);

  const bounds = [
    region.longitude - region.longitudeDelta / 2,
    region.latitude - region.latitudeDelta / 2,
    region.longitude + region.longitudeDelta / 2,
    region.latitude + region.latitudeDelta / 2,
  ] as [number, number, number, number];

  const zoom = Math.round(Math.log(360 / region.longitudeDelta) / Math.LN2);

  return clusterIndex.getClusters(bounds, zoom);
};

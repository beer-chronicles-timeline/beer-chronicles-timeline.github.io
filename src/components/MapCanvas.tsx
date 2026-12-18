"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import { loadMapLibre, type MapLibreEngine } from "@/lib/mapLibreLoader";
import type { MapPlaceGroup } from "@/lib/mapPlaceGroups";
import { getTheme, subscribeToTheme } from "@/lib/theme";
import styles from "./MapExplorer.module.css";

type MapMarkerGroup = {
  latitude: number;
  longitude: number;
  placeGroups: MapPlaceGroup[];
};

type MapCanvasProps = {
  groups: MapPlaceGroup[];
  focusedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
};

const getMapStyle = () =>
  `https://tiles.openfreemap.org/styles/${getTheme() === "dark" ? "dark" : "positron"}`;

function clusterVisibleGroups(
  groups: MapPlaceGroup[],
  map: MapLibreMap
): MapMarkerGroup[] {
  const clusters: MapMarkerGroup[] = [];

  groups.forEach((group) => {
    const point = map.project([group.longitude, group.latitude]);
    const nearbyCluster = clusters.find((cluster) => {
      const clusterPoint = map.project([
        cluster.longitude,
        cluster.latitude,
      ]);
      return Math.hypot(point.x - clusterPoint.x, point.y - clusterPoint.y) < 48;
    });

    if (!nearbyCluster) {
      clusters.push({
        latitude: group.latitude,
        longitude: group.longitude,
        placeGroups: [group],
      });
      return;
    }

    nearbyCluster.placeGroups.push(group);
    nearbyCluster.latitude =
      nearbyCluster.placeGroups.reduce(
        (sum, placeGroup) => sum + placeGroup.latitude,
        0
      ) / nearbyCluster.placeGroups.length;
    nearbyCluster.longitude =
      nearbyCluster.placeGroups.reduce(
        (sum, placeGroup) => sum + placeGroup.longitude,
        0
      ) / nearbyCluster.placeGroups.length;
  });

  return clusters;
}

export default function MapCanvas({
  groups,
  focusedPlaceId,
  onSelectPlace,
}: MapCanvasProps) {
  const chooserRef = useRef<HTMLDialogElement | null>(null);
  const [nearby, setNearby] = useState<MapPlaceGroup[]>([]);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const engineRef = useRef<MapLibreEngine | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [mapUnavailable, setMapUnavailable] = useState(false);

  useEffect(() => {
    if (nearby.length) chooserRef.current?.showModal();
  }, [nearby]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    let active = true;
    const unsubscribe = subscribeToTheme(() => {
      mapRef.current?.setStyle(getMapStyle());
    });
    void loadMapLibre().then((engine) => {
      if (!active || !mapContainerRef.current) return;
      let map: MapLibreMap;
      try {
        map = new engine.Map({
          container: mapContainerRef.current,
          center: [8, 28],
          zoom: 1.15,
          minZoom: 1,
          maxZoom: 12,
          attributionControl: false,
          style: getMapStyle(),
        });
      } catch {
        // Keep search and the place index usable without a working renderer.
        setMapUnavailable(true);
        return;
      }
      map.addControl(
        new engine.NavigationControl({ showCompass: false }),
        "top-right"
      );
      map.addControl(
        new engine.AttributionControl({ compact: true }),
        "bottom-right"
      );
      engineRef.current = engine;
      mapRef.current = map;
      setMapReady(true);
    }).catch(() => {
      if (active) setMapUnavailable(true);
    });

    return () => {
      active = false;
      unsubscribe();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const engine = engineRef.current;
    if (!map || !mapReady || !engine) return;

    const renderMarkers = () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = clusterVisibleGroups(groups, map).map(
        (markerGroup) => {
          const entryCount = markerGroup.placeGroups.reduce(
            (sum, group) => sum + group.locations.length,
            0
          );
          const placeNames = markerGroup.placeGroups
            .map((group) => group.placeName)
            .join(", ");
          const isCluster = markerGroup.placeGroups.length > 1;
          // Close sites can remain clustered even at the maximum zoom.
          const needsChoice = isCluster && map.getZoom() >= 9;
          const markerLabel = isCluster
            ? `${needsChoice ? "Choose from" : "Zoom to"} ${markerGroup.placeGroups.length} nearby places with ${entryCount} entries`
            : `${placeNames}: ${entryCount} ${
                entryCount === 1 ? "entry" : "entries"
              }`;
          const button = document.createElement("button");
          button.type = "button";
          button.className = styles.marker;
          button.dataset.precision = isCluster
            ? "cluster"
            : markerGroup.placeGroups[0].precision;
          button.textContent = String(entryCount);
          button.setAttribute("aria-label", markerLabel);
          button.addEventListener("click", () => {
            if (needsChoice) {
              setNearby(markerGroup.placeGroups);
              return;
            }
            if (isCluster) {
              map.easeTo({
                center: [markerGroup.longitude, markerGroup.latitude],
                zoom: Math.min(map.getZoom() + 2, map.getMaxZoom()),
                duration: 500,
              });
              return;
            }

            onSelectPlace(markerGroup.placeGroups[0].placeId);
          });

          return new engine.Marker({ element: button })
            .setLngLat([markerGroup.longitude, markerGroup.latitude])
            .addTo(map);
        }
      );
    };

    renderMarkers();
    map.on("moveend", renderMarkers);

    return () => {
      map.off("moveend", renderMarkers);
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
    };
  }, [groups, mapReady, onSelectPlace]);

  useEffect(() => {
    const map = mapRef.current;
    const group = groups.find((candidate) => candidate.placeId === focusedPlaceId);
    if (!map || !mapReady || !group) return;

    map.easeTo({
      center: [group.longitude, group.latitude],
      zoom: Math.max(map.getZoom(), 7),
      duration: 500,
    });
  }, [focusedPlaceId, groups, mapReady]);

  return (
    <>
      <div
        ref={mapContainerRef}
        className={styles.mapCanvas}
        aria-label="World map of Beer Chronicles entries"
      />
      <dialog
        ref={chooserRef}
        aria-labelledby="nearby-heading"
        onClose={() => setNearby([])}
        className="m-auto max-h-[80dvh] w-96 max-w-[90vw] overflow-auto rounded-2xl bg-white p-5 text-stone-900 shadow-xl backdrop:bg-black/40"
      >
        <h3 id="nearby-heading" className="font-serif text-xl font-semibold">
          Choose a nearby place
        </h3>
        <ul className="my-4 space-y-2">
          {nearby.map((group) => (
            <li key={group.placeId}>
              <button
                type="button"
                className="min-h-11 w-full rounded-lg border border-stone-300 px-3 py-2 text-left hover:bg-stone-100"
                onClick={() => {
                  chooserRef.current?.close();
                  onSelectPlace(group.placeId);
                }}
              >
                {group.placeName}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="min-h-11 rounded-lg bg-stone-900 px-4 text-white"
          onClick={() => chooserRef.current?.close()}
        >
          Close
        </button>
      </dialog>
      {!mapReady && !mapUnavailable && (
        <div className={styles.mapLoading} role="status">
          Loading interactive map…
        </div>
      )}
      {mapUnavailable && (
        <p className={`${styles.mapLoading} px-6 text-center`} role="status">
          Interactive map unavailable. Use place search or browse the reviewed
          places below.
        </p>
      )}
    </>
  );
}

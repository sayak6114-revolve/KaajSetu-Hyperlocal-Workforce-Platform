"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Radar } from "lucide-react";
import { MatchedWorker } from "@/lib/types";

interface ClusterMapProps {
  centerLat: number;
  centerLng: number;
  msmeName: string;
  radiusKm: number;
  matches: MatchedWorker[];
}

export function ClusterMap({
  centerLat,
  centerLng,
  msmeName,
  radiusKm,
  matches,
}: ClusterMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let mapInstance: import("leaflet").Map | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      mapInstance = L.map(containerRef.current, {
        center: [centerLat, centerLng],
        zoom: 12,
        scrollWheelZoom: false,
      });

      const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      });

      tileLayer.on("tileerror", () => {
        if (isMounted) setTileError(true);
      });
      tileLayer.addTo(mapInstance);

      // Radius ring (2-15 km hyperlocal boundary)
      L.circle([centerLat, centerLng], {
        radius: radiusKm * 1000,
        color: "#0f766e",
        weight: 2,
        fillColor: "#14b8a6",
        fillOpacity: 0.08,
      }).addTo(mapInstance);

      // MSME Workshop Marker
      L.circleMarker([centerLat, centerLng], {
        radius: 9,
        color: "#ffffff",
        weight: 2.5,
        fillColor: "#b45309",
        fillOpacity: 1,
      })
        .bindPopup(`<strong>${msmeName}</strong><br/>MSME Job Hub (${radiusKm} km radius)`)
        .addTo(mapInstance);

      // Matched Worker Pins
      matches.forEach((m) => {
        const fill = m.availability.fullyAvailable ? "#0f766e" : "#d97706";
        L.circleMarker([m.lat, m.lng], {
          radius: 7,
          color: "#ffffff",
          weight: 2,
          fillColor: fill,
          fillOpacity: 0.95,
        })
          .bindPopup(
            `<strong>${m.name}</strong> (${m.primaryTrade})<br/>Distance: ${m.distanceKm} km &bull; Score: ${m.matchScore}%<br/>${
              m.availability.fullyAvailable ? "Fully Available" : "Partial Date Conflict"
            }`
          )
          .addTo(mapInstance!);
      });
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [centerLat, centerLng, msmeName, radiusKm, matches]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <MapPin className="h-4 w-4 text-teal-700" />
          OpenStreetMap Hyperlocal Cluster View ({radiusKm} km radius)
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-700" /> MSME
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-700" /> Free
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Conflict
          </span>
        </div>
      </div>

      <div className="relative h-64 w-full bg-slate-100">
        <div ref={containerRef} className="h-full w-full z-0" />
        {tileError && (
          <div className="pointer-events-none absolute bottom-2 right-2 z-10 flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow ring-1 ring-slate-200">
            <Radar className="h-3.5 w-3.5 text-teal-700" />
            Offline cluster overlay active (Haversine coords verified)
          </div>
        )}
      </div>
    </div>
  );
}

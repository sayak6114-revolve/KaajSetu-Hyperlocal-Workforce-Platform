"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Radar } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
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
  const { t } = useLanguage();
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
        color: "#c2410c",
        weight: 2,
        fillColor: "#f97316",
        fillOpacity: 0.1,
      }).addTo(mapInstance);

      // MSME Workshop Marker
      L.circleMarker([centerLat, centerLng], {
        radius: 9,
        color: "#ffffff",
        weight: 2.5,
        fillColor: "#9a3412",
        fillOpacity: 1,
      })
        .bindPopup(`<strong>${msmeName}</strong><br/>MSME Job Hub (${radiusKm} km radius)`)
        .addTo(mapInstance);

      // Matched Worker Pins
      matches.forEach((m) => {
        const fill = m.availability.fullyAvailable ? "#ea580c" : "#f59e0b";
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
    <div className="overflow-hidden rounded-xl border border-orange-200 bg-[#FFFDF9] dark:border-stone-800 dark:bg-stone-900">
      <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50/80 px-3.5 py-2.5 text-xs dark:border-stone-800 dark:bg-stone-800/80">
        <div className="flex items-center gap-1.5 font-semibold text-stone-800 dark:text-stone-100">
          <MapPin className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
          {t("map.title")} ({radiusKm} {t("common.km")})
        </div>
        <div className="flex items-center gap-3 text-[11px] text-stone-700 dark:text-stone-300">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#9a3412]" /> {t("auth.roleMsme")}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-600" /> {t("worker.freeSlot")}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> {t("worker.busySlot")}
          </span>
        </div>
      </div>

      <div className="relative h-64 w-full bg-orange-50/40 dark:bg-stone-950/60">
        <div ref={containerRef} className="z-0 h-full w-full dark:brightness-90 dark:contrast-105" />
        {tileError && (
          <div className="pointer-events-none absolute bottom-2 right-2 z-10 flex items-center gap-1.5 rounded-md bg-[#FFFDF9]/95 px-2.5 py-1 text-[11px] font-medium text-stone-700 shadow ring-1 ring-orange-200 dark:bg-stone-900/95 dark:text-stone-200 dark:ring-stone-700">
            <Radar className="h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
            {t("map.tileFallback")}
          </div>
        )}
      </div>
    </div>
  );
}

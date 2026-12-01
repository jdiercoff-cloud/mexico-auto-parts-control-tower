"use client";

import { useEffect, useRef, useState } from "react";
import type * as LeafletTypes from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  shipmentDetails,
  shipmentLocations,
  shipmentRoute,
  truckPosition,
  truckProgressPercent,
  type ShipmentLocation,
} from "@/data/shipment-visibility";
import { formatNumber } from "@/lib/format";

const CARTO_API_KEY =
  process.env.NEXT_PUBLIC_CARTO_API_KEY ??
  "cb1_5jhs_1_3fd6cbc95703604b56b0ced8";
const MAP_TILES = `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${CARTO_API_KEY}`;
const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function locationPopup(location: ShipmentLocation) {
  return `
    <div class="shipment-popup">
      <p class="shipment-popup__eyebrow">
        <span class="shipment-popup__code shipment-popup__code--${location.kind}">${location.code}</span>
        ${escapeHtml(location.role)}
      </p>
      <h3 class="shipment-popup__title">${escapeHtml(location.name)}</h3>
      <p class="shipment-popup__region">${escapeHtml(location.region)}</p>
      <p class="shipment-popup__body">${escapeHtml(location.description)}</p>
      <p class="shipment-popup__note">Simulated prototype location.</p>
    </div>
  `;
}

function truckPopup() {
  return `
    <div class="shipment-popup">
      <p class="shipment-popup__eyebrow">
        <span class="shipment-popup__code shipment-popup__code--truck">Truck</span>
        Simulated position
      </p>
      <h3 class="shipment-popup__title">${shipmentDetails.id} · ${shipmentDetails.statusLabel}</h3>
      <p class="shipment-popup__region">${shipmentDetails.statusDetail}</p>
      <dl class="shipment-popup__grid">
        <div>
          <dt>Product</dt>
          <dd>${escapeHtml(shipmentDetails.product)}</dd>
        </div>
        <div>
          <dt>Quantity</dt>
          <dd>${formatNumber(shipmentDetails.quantity)} units</dd>
        </div>
        <div>
          <dt>Supplier</dt>
          <dd>${escapeHtml(shipmentDetails.supplier)}</dd>
        </div>
        <div>
          <dt>Destination</dt>
          <dd>${escapeHtml(shipmentDetails.destination)}</dd>
        </div>
      </dl>
      <div class="shipment-popup__progress">
        <span>Route progress</span>
        <span>${truckProgressPercent}%</span>
      </div>
      <div class="shipment-popup__progress-track" aria-hidden="true">
        <span style="width: ${truckProgressPercent}%"></span>
      </div>
      <p class="shipment-popup__note">Prototype only. This is not a live GPS position.</p>
    </div>
  `;
}

export default function ShipmentRouteMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletTypes.Map | null>(null);
  const fitRouteRef = useRef<(() => void) | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let map: LeafletTypes.Map | null = null;
    let resizeObserver: ResizeObserver | null = null;

    async function initialiseMap() {
      try {
        const L = await import("leaflet");
        const container = containerRef.current;

        if (cancelled || !container) {
          return;
        }

        map = L.map(container, {
          center: [24.6, -100.35],
          zoom: 6,
          minZoom: 4,
          maxZoom: 14,
          zoomControl: false,
          scrollWheelZoom: true,
          touchZoom: true,
          doubleClickZoom: true,
          dragging: true,
          attributionControl: true,
        });
        const mapInstance = map;

        L.tileLayer(MAP_TILES, {
          attribution: MAP_ATTRIBUTION,
          maxZoom: 19,
        }).addTo(mapInstance);

        const routeBounds = L.latLngBounds([
          ...shipmentRoute,
          ...shipmentLocations.map(
            (location) => location.displayCoordinates ?? location.coordinates,
          ),
        ]);

        const fitRoute = (animate: boolean) => {
          const isCompact = container.clientWidth < 640;
          const options: LeafletTypes.FitBoundsOptions = {
            padding: isCompact ? [28, 28] : [64, 64],
            maxZoom: 7,
            animate,
            duration: animate ? 0.7 : undefined,
          };

          if (animate) {
            mapInstance.flyToBounds(routeBounds, options);
          } else {
            mapInstance.fitBounds(routeBounds, options);
          }
        };

        // White casing keeps the blue route line legible over map labels.
        L.polyline(shipmentRoute, {
          color: "#ffffff",
          weight: 9,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
          interactive: false,
        }).addTo(mapInstance);

        L.polyline(shipmentRoute, {
          color: "#2563eb",
          weight: 4,
          opacity: 1,
          lineCap: "round",
          lineJoin: "round",
          interactive: false,
        }).addTo(mapInstance);

        const locationColours: Record<
          ShipmentLocation["kind"],
          { border: string }
        > = {
          supplier: { border: "#8c1023" },
          border: { border: "#d97706" },
          delivery: { border: "#059669" },
        };

        shipmentLocations.forEach((location) => {
          const displayPosition =
            location.displayCoordinates ?? location.coordinates;

          if (location.displayCoordinates) {
            L.polyline([location.coordinates, location.displayCoordinates], {
              color: "#64748b",
              weight: 1.2,
              opacity: 0.75,
              dashArray: "3 4",
              interactive: false,
            }).addTo(mapInstance);

            L.circleMarker(location.coordinates, {
              radius: 3.5,
              color: "#ffffff",
              weight: 1.5,
              fillColor: locationColours[location.kind].border,
              fillOpacity: 1,
              interactive: false,
            }).addTo(mapInstance);
          }

          const iconSize = location.code === "A" ? 36 : 30;
          const icon = L.divIcon({
            className: "shipment-location-marker",
            html: `<span class="route-marker route-marker--${location.kind}">${location.code}</span>`,
            iconSize: [iconSize, iconSize],
            iconAnchor: [iconSize / 2, iconSize / 2],
            popupAnchor: [0, -22],
          });

          const marker = L.marker(displayPosition, {
            icon,
            title: `${location.code} · ${location.name}`,
            alt: `${location.role}: ${location.name}, ${location.region}`,
            riseOnHover: true,
          }).addTo(mapInstance);

          marker.bindPopup(locationPopup(location), {
            className: "shipment-popup-shell",
            maxWidth: 310,
            minWidth: 250,
            autoPanPadding: [24, 24],
          });

          marker.bindTooltip(`${location.code} · ${location.name}`, {
            permanent: true,
            direction:
              location.code === "B"
                ? "left"
                : location.code === "C"
                  ? "right"
                  : "top",
            offset:
              location.code === "B"
                ? [-10, 0]
                : location.code === "C"
                  ? [10, 0]
                  : [0, -10],
            className: "route-tooltip",
          });
        });

        const truckIcon = L.divIcon({
          className: "shipment-truck-marker",
          html: `
            <span class="truck-marker__pulse" aria-hidden="true"></span>
            <span class="truck-marker__body" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 7h11v9H2z" />
                <path d="M13 10h4.5l3.5 3.5V16h-3" />
                <path d="M13 16h-2" />
                <circle cx="6.5" cy="18" r="1.8" />
                <circle cx="17.5" cy="18" r="1.8" />
              </svg>
            </span>
          `,
          iconSize: [50, 50],
          iconAnchor: [25, 25],
          popupAnchor: [0, -26],
        });

        const truckMarker = L.marker(truckPosition, {
          icon: truckIcon,
          title: `${shipmentDetails.id} · simulated truck position`,
          alt: "Simulated truck position approaching Nuevo Laredo",
          zIndexOffset: 1000,
          riseOnHover: true,
        }).addTo(mapInstance);

        truckMarker.bindPopup(truckPopup(), {
          className: "shipment-popup-shell",
          maxWidth: 330,
          minWidth: 270,
          autoPanPadding: [24, 24],
        });

        truckMarker.bindTooltip(`${shipmentDetails.id} · In transit`, {
          permanent: true,
          direction: "top",
          offset: [0, -20],
          className: "truck-tooltip",
        });

        mapRef.current = map;
        fitRouteRef.current = () => fitRoute(true);
        fitRoute(false);

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            map?.invalidateSize({ animate: false });
          });
          resizeObserver.observe(container);
        }

        if (!cancelled) {
          setMapReady(true);
        }
      } catch (error) {
        console.error("Unable to initialise the shipment map", error);
        if (!cancelled) {
          setMapError(true);
        }
      }
    }

    initialiseMap();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      fitRouteRef.current = null;
      mapRef.current = null;
      map?.remove();
      map = null;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
      <div
        ref={containerRef}
        role="application"
        aria-label="Interactive simulated map of shipment MX-001 from San Luis Potosí through Nuevo Laredo to Laredo, Texas"
        aria-describedby="shipment-map-help"
        className="shipment-map h-[540px] w-full sm:h-[600px]"
      />

      <div className="pointer-events-none absolute left-4 top-4 z-[1000] hidden w-[250px] rounded-lg border border-white/80 bg-white/95 p-3 shadow-lg backdrop-blur sm:block">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-sky-700 ring-1 ring-inset ring-sky-200">
            Simulated
          </span>
          <span className="text-[10px] font-medium text-slate-500">
            {shipmentDetails.id}
          </span>
        </div>
        <p className="mt-2 text-sm font-semibold text-slate-950">
          {shipmentDetails.statusLabel}
        </p>
        <p className="text-xs text-slate-600">{shipmentDetails.statusDetail}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{ width: `${truckProgressPercent}%` }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
          <span>Route progress</span>
          <span className="font-semibold text-slate-700">
            {truckProgressPercent}%
          </span>
        </div>
      </div>

      <div className="absolute right-4 top-4 z-[1000] flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => fitRouteRef.current?.()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
          </svg>
          Fit route
        </button>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white/95 shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Zoom in"
            className="flex h-9 w-9 items-center justify-center text-lg font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
          >
            +
          </button>
          <div className="h-px bg-slate-200" />
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Zoom out"
            className="flex h-9 w-9 items-center justify-center text-lg font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
          >
            −
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] hidden rounded-lg border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur md:block">
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
          Route legend
        </p>
        <ul className="mt-2 space-y-1.5 text-[11px] text-slate-600">
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-maroon-800 text-[8px] font-bold text-white">
              A
            </span>
            Supplier pickup
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-white">
              B
            </span>
            Border crossing
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[8px] font-bold text-white">
              C
            </span>
            Delivery destination
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-blue-600 text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-2.5 w-2.5"
                aria-hidden="true"
              >
                <path d="M3 7h10v9H3zM13 10h4l3 3v3h-2" />
                <circle cx="7" cy="18" r="1.5" />
                <circle cx="17" cy="18" r="1.5" />
              </svg>
            </span>
            Simulated truck
          </li>
        </ul>
      </div>

      {!mapReady && !mapError ? (
        <div className="absolute inset-0 z-[1100] flex items-center justify-center bg-slate-100/90">
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
            <span className="text-xs font-medium text-slate-600">
              Preparing simulated route map…
            </span>
          </div>
        </div>
      ) : null}

      {mapError ? (
        <div className="absolute inset-0 z-[1100] flex items-center justify-center bg-slate-100/95 p-6">
          <div className="max-w-sm rounded-lg border border-amber-200 bg-white p-4 text-center shadow-sm">
            <p className="text-sm font-semibold text-slate-950">
              Map could not be loaded
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              The route data is still available in the shipment panel and
              timeline. Check the browser console or network access to the map
              tile provider.
            </p>
          </div>
        </div>
      ) : null}

      <p className="sr-only" id="shipment-map-help">
        Use the plus and minus buttons to zoom, drag the map to pan, and select
        the Fit route button to show the full simulated route. Markers A, B and
        C open location details. The truck marker opens simulated shipment
        details.
      </p>
    </div>
  );
}

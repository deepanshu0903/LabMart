"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// Fix Leaflet default marker icons not loading correctly in Webpack/Next.js dynamic builds
const DefaultIcon = L.divIcon({className:"labmart-map-marker",html:'<div style="width:16px;height:16px;border:3px solid white;border-radius:50%;background:#2563eb;box-shadow:0 1px 5px #334155"></div>',iconSize:[16,16],iconAnchor:[8,8]});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom CSS-based divIcon for user location showing a pulsating blue circle
const UserIcon = L.divIcon({
  className: "custom-user-marker-container",
  html: `<div class="relative flex items-center justify-center h-6 w-6">
    <div class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500/40 opacity-75"></div>
    <div class="relative inline-flex rounded-full h-3.5 w-3.5 bg-blue-600 border border-white shadow-sm"></div>
  </div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

// Component to dynamically update map center and pan smoothly when user location changes
function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

interface MapProps {
  userCoords: { lat: number; lng: number } | null;
  branches: any[];
}

export default function TestLocationMap({ userCoords, branches }: MapProps) {
  const defaultCenter: [number, number] = userCoords
    ? [userCoords.lat, userCoords.lng]
    : branches.length > 0 && branches[0].latitude && branches[0].longitude
    ? [Number(branches[0].latitude), Number(branches[0].longitude)]
    : [17.3850, 78.4867]; // Fallback to Connaught Place, New Delhi

  return (
    <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm relative z-10">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
      >
        <ChangeView center={defaultCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User Current / Entered Location Marker */}
        {userCoords && (
          <Marker position={[userCoords.lat, userCoords.lng]} icon={UserIcon}>
            <Popup>
              <div className="text-xs font-bold text-slate-800">Search reference point</div>
            </Popup>
          </Marker>
        )}

        {/* Center Branch Locations */}
        {branches.map((b) => {
          if (!b.latitude || !b.longitude) return null;
          return (
            <Marker key={b.id} position={[Number(b.latitude), Number(b.longitude)]}>
              <Popup>
                <div className="p-1 max-w-[200px]">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-0.5">{b.name}</h4>
                  <p className="text-[10px] text-slate-500 leading-normal mb-1">{b.address || "Locality reference only"}</p>
                  <p className="text-xs">{b.location_quality==="provider"?"Provider location":"Approximate locality marker"}</p>
                  {b.phone && <p className="text-[10px] text-slate-400 font-semibold">Ph: {b.phone}</p>}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

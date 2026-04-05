import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Search, Navigation, ChevronUp, ChevronDown, Clock, Car, IndianRupee, Wifi } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useListParkingSpots, useGetParkingSummary } from "@workspace/api-client-react";

// Fix leaflet default icon issue
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function createPulsingIcon(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
    <circle cx="18" cy="18" r="14" fill="${color}" fill-opacity="0.25"/>
    <circle cx="18" cy="18" r="10" fill="${color}" fill-opacity="0.5"/>
    <circle cx="18" cy="18" r="7" fill="${color}"/>
    <circle cx="18" cy="18" r="4" fill="white"/>
    <line x1="18" y1="25" x2="18" y2="40" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [36, 44],
    iconAnchor: [18, 40],
    popupAnchor: [0, -44],
  });
}

function createUserIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#3b82f6" fill-opacity="0.25"/>
    <circle cx="12" cy="12" r="7" fill="#3b82f6" fill-opacity="0.5"/>
    <circle cx="12" cy="12" r="5" fill="#3b82f6"/>
    <circle cx="12" cy="12" r="3" fill="white"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function LocationButton({ userLocation }: { userLocation: [number, number] | null }) {
  const map = useMap();
  return (
    <button
      onClick={() => {
        if (userLocation) map.setView(userLocation, 15, { animate: true });
        else map.setView([19.076, 72.8777], 12, { animate: true });
      }}
      className="absolute bottom-32 right-4 z-[1000] bg-card border border-border rounded-xl p-3 shadow-lg hover:bg-secondary transition-colors"
      data-testid="button-locate-me"
    >
      <Navigation className="size-5 text-primary" />
    </button>
  );
}

type ParkingSpot = {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  totalSlots: number;
  availableSlots: number;
  pricePerHour: number;
  openTime: string;
  closeTime: string;
  amenities: string[];
  createdAt: string;
};

export default function MapPage() {
  const [, setLocation] = useLocation();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);

  const { data: spots = [], isLoading } = useListParkingSpots();
  const { data: summary } = useGetParkingSummary();

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {}
    );
  }, []);

  const filtered = (spots as ParkingSpot[]).filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.address.toLowerCase().includes(search.toLowerCase())
  );

  const handleSpotClick = (spot: ParkingSpot) => {
    setSelectedSpot(spot);
    setPanelOpen(true);
  };

  return (
    <div className="relative flex-1 flex flex-col h-[calc(100vh-56px)] overflow-hidden">
      {/* Map */}
      <div className="absolute inset-0 z-0">
        <MapContainer
          center={[19.076, 72.8777]}
          zoom={12}
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {userLocation && (
            <Marker position={userLocation} icon={createUserIcon()}>
              <Popup>Your location</Popup>
            </Marker>
          )}

          {(spots as ParkingSpot[]).map((spot) => {
            const isAvailable = spot.availableSlots > 0;
            const color = isAvailable ? "#22c55e" : "#ef4444";
            return (
              <Marker
                key={spot.id}
                position={[spot.lat, spot.lng]}
                icon={createPulsingIcon(color)}
                eventHandlers={{
                  click: () => handleSpotClick(spot),
                }}
              >
                <Popup>
                  <div className="p-1 min-w-[180px]">
                    <div className="font-semibold text-sm mb-1">{spot.name}</div>
                    <div className="text-xs text-muted-foreground mb-2">{spot.address}</div>
                    <div className="flex items-center gap-3 text-xs mb-2">
                      <span className={`font-bold ${isAvailable ? "text-green-400" : "text-red-400"}`}>
                        {isAvailable ? `${spot.availableSlots} slots free` : "Full"}
                      </span>
                      <span className="text-primary font-semibold">₹{spot.pricePerHour}/hr</span>
                    </div>
                    <button
                      onClick={() => setLocation(`/parking/${spot.id}`)}
                      className="w-full bg-primary text-primary-foreground text-xs py-1.5 px-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
          <LocationButton userLocation={userLocation} />
        </MapContainer>
      </div>

      {/* Search Bar */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="absolute top-4 left-4 right-4 z-[1000]"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search parking spots..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setPanelOpen(true)}
            className="w-full bg-card/95 backdrop-blur-xl border border-border rounded-2xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground shadow-xl outline-none focus:ring-2 focus:ring-primary/50"
            data-testid="input-search"
          />
        </div>

        {/* Summary pills */}
        {summary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2 mt-2 flex-wrap"
          >
            <div className="bg-card/90 backdrop-blur border border-border rounded-full px-3 py-1 text-xs flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              <span className="text-muted-foreground">{summary.availableSpots} spots available</span>
            </div>
            <div className="bg-card/90 backdrop-blur border border-border rounded-full px-3 py-1 text-xs flex items-center gap-1.5">
              <IndianRupee className="size-3 text-primary" />
              <span className="text-muted-foreground">avg ₹{summary.averagePrice?.toFixed(0)}/hr</span>
            </div>
            <div className="bg-card/90 backdrop-blur border border-border rounded-full px-3 py-1 text-xs flex items-center gap-1.5">
              <Car className="size-3 text-primary" />
              <span className="text-muted-foreground">{summary.totalBookingsToday} booked today</span>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Bottom Panel */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-[1000] bg-card/95 backdrop-blur-xl border-t border-border rounded-t-3xl shadow-2xl"
        initial={{ y: "80%" }}
        animate={{ y: panelOpen ? "0%" : "75%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 50) setPanelOpen(false);
          else setPanelOpen(true);
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing" onClick={() => setPanelOpen(!panelOpen)}>
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30"></div>
        </div>

        <div className="px-4 pb-2 flex items-center justify-between">
          <h3 className="font-semibold text-sm">
            {selectedSpot ? "Selected Spot" : `${filtered.length} Parking Spots`}
          </h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-400"></div>Available</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400"></div>Full</div>
          </div>
        </div>

        {/* Spot Cards */}
        <div className="overflow-y-auto max-h-64 px-4 pb-6 space-y-3">
          {isLoading ? (
            <div className="space-y-2">
              {[1,2,3].map(i => (
                <div key={i} className="h-20 bg-secondary/50 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((spot, i) => (
                <motion.div
                  key={spot.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setLocation(`/parking/${spot.id}`)}
                  className="bg-secondary/40 border border-border/50 rounded-2xl p-3 cursor-pointer hover:bg-secondary/70 hover:border-primary/30 transition-all group"
                  data-testid={`card-parking-${spot.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0 mr-2">
                      <h4 className="font-semibold text-sm truncate">{spot.name}</h4>
                      <p className="text-xs text-muted-foreground truncate">{spot.address}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-sm font-bold text-primary">₹{spot.pricePerHour}/hr</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${spot.availableSlots > 0 ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                        {spot.availableSlots > 0 ? `${spot.availableSlots} free` : "Full"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Car className="size-3" />{spot.totalSlots} total</span>
                    <span className="flex items-center gap-1"><Clock className="size-3" />{spot.openTime} - {spot.closeTime}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </div>
  );
}

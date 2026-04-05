import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  MapPin, Clock, Car, IndianRupee, Shield, Zap, Droplets,
  ChevronLeft, CalendarClock, ArrowRight, Users, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetParkingSpot, getGetParkingSpotQueryKey } from "@workspace/api-client-react";
import { getUser } from "../lib/auth";

const amenityIcons: Record<string, React.ReactNode> = {
  CCTV: <Shield className="size-3" />,
  Security: <Shield className="size-3" />,
  "EV Charging": <Zap className="size-3" />,
  Valet: <Star className="size-3" />,
  "Car Wash": <Droplets className="size-3" />,
  Restrooms: <Users className="size-3" />,
  "24/7 Staff": <Users className="size-3" />,
};

function getMinDateTime() {
  const now = new Date();
  now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15, 0, 0);
  return now.toISOString().slice(0, 16);
}

export default function ParkingPage() {
  const [, params] = useRoute("/parking/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);
  const user = getUser();

  const { data: spot, isLoading } = useGetParkingSpot(id, {
    query: { enabled: !!id, queryKey: getGetParkingSpotQueryKey(id) }
  });

  const minTime = getMinDateTime();
  const [startTime, setStartTime] = useState(minTime);
  const [endTime, setEndTime] = useState(() => {
    const d = new Date(minTime);
    d.setHours(d.getHours() + 2);
    return d.toISOString().slice(0, 16);
  });

  const totalHours = Math.max(0.5, (new Date(endTime).getTime() - new Date(startTime).getTime()) / (1000 * 60 * 60));
  const totalAmount = spot ? Math.round(totalHours * (spot as { pricePerHour: number }).pricePerHour * 100) / 100 : 0;

  const handleBook = () => {
    if (!spot || !user) return;
    const s = spot as { id: number; name: string; address: string; pricePerHour: number; availableSlots: number };
    if (s.availableSlots <= 0) return;
    const pending = {
      parkingSpotId: s.id,
      parkingSpotName: s.name,
      parkingSpotAddress: s.address,
      pricePerHour: s.pricePerHour,
      startTime,
      endTime,
      totalHours: Math.round(totalHours * 10) / 10,
      totalAmount,
      userId: user.userId,
      userName: user.userName,
    };
    sessionStorage.setItem("pendingBooking", JSON.stringify(pending));
    setLocation("/payment");
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-4 space-y-4">
        <div className="h-8 w-32 bg-secondary/50 rounded-lg animate-pulse"></div>
        <div className="h-48 bg-secondary/50 rounded-2xl animate-pulse"></div>
        <div className="h-64 bg-secondary/50 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  if (!spot) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Parking spot not found</p>
      </div>
    );
  }

  const s = spot as {
    id: number; name: string; address: string; lat: number; lng: number;
    totalSlots: number; availableSlots: number; pricePerHour: number;
    openTime: string; closeTime: string; amenities: string[]; createdAt: string;
  };

  const isAvailable = s.availableSlots > 0;
  const availabilityPct = Math.round((s.availableSlots / s.totalSlots) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 overflow-y-auto pb-8"
    >
      {/* Hero */}
      <div className="relative bg-gradient-to-b from-primary/10 to-background px-4 pt-4 pb-6">
        <button
          onClick={() => setLocation("/map")}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors mb-4 text-sm"
          data-testid="button-back"
        >
          <ChevronLeft className="size-4" />
          Back to Map
        </button>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-start justify-between mb-2">
            <h1 className="text-2xl font-bold leading-tight flex-1 mr-3">{s.name}</h1>
            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full shrink-0 ${isAvailable ? "bg-green-500/20 text-green-400 ring-1 ring-green-500/30" : "bg-red-500/20 text-red-400 ring-1 ring-red-500/30"}`}>
              {isAvailable ? "Available" : "Full"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-4">
            <MapPin className="size-4 text-primary shrink-0" />
            <span>{s.address}</span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Available", value: `${s.availableSlots}`, sub: `of ${s.totalSlots}`, color: isAvailable ? "text-green-400" : "text-red-400" },
              { label: "Price", value: `₹${s.pricePerHour}`, sub: "per hour", color: "text-primary" },
              { label: "Hours", value: `${s.openTime}`, sub: `to ${s.closeTime}`, color: "text-foreground" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + i * 0.08 }}
                className="bg-card border border-border rounded-2xl p-3 text-center"
              >
                <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
                <div className="text-xs text-muted-foreground/60">{stat.sub}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="px-4 space-y-4">
        {/* Availability bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-2xl p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Slot Availability</span>
            <span className="text-xs text-muted-foreground">{availabilityPct}% free</span>
          </div>
          <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${availabilityPct}%` }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
              className={`h-full rounded-full ${isAvailable ? "bg-green-500" : "bg-red-500"}`}
            />
          </div>
        </motion.div>

        {/* Amenities */}
        {s.amenities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-card border border-border rounded-2xl p-4"
          >
            <h3 className="text-sm font-medium mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {s.amenities.map((a) => (
                <div key={a} className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-2.5 py-1.5 rounded-full">
                  {amenityIcons[a] || <Star className="size-3" />}
                  <span>{a}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Booking Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-border rounded-2xl p-4"
        >
          <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
            <CalendarClock className="size-4 text-primary" />
            Select Time Slot
          </h3>

          <div className="space-y-3 mb-4">
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">Start Time</label>
              <input
                type="datetime-local"
                value={startTime}
                min={minTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  const end = new Date(e.target.value);
                  end.setHours(end.getHours() + 2);
                  setEndTime(end.toISOString().slice(0, 16));
                }}
                className="w-full bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                data-testid="input-start-time"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">End Time</label>
              <input
                type="datetime-local"
                value={endTime}
                min={startTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                data-testid="input-end-time"
              />
            </div>
          </div>

          {/* Price breakdown */}
          <motion.div
            key={`${totalHours}-${totalAmount}`}
            initial={{ scale: 0.98 }}
            animate={{ scale: 1 }}
            className="bg-primary/5 border border-primary/20 rounded-xl p-3 mb-4 space-y-1"
          >
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Duration</span>
              <span>{Math.round(totalHours * 10) / 10} hours</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Rate</span>
              <span>₹{s.pricePerHour}/hr</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-primary border-t border-primary/20 pt-1 mt-1">
              <span>Total</span>
              <span>₹{totalAmount}</span>
            </div>
          </motion.div>

          <motion.div whileTap={{ scale: 0.97 }}>
            <Button
              onClick={handleBook}
              disabled={!isAvailable}
              className="w-full h-12 text-base font-semibold gap-2 shadow-[0_0_20px_hsl(var(--primary)/0.3)] hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)] transition-all"
              data-testid="button-book-now"
            >
              {isAvailable ? (
                <>Book Now <ArrowRight className="size-4" /></>
              ) : (
                "No Slots Available"
              )}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}

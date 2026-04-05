import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, MapPin, Clock, Car, IndianRupee, Home, List, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetBooking, getGetBookingQueryKey } from "@workspace/api-client-react";

function Particle({ delay }: { delay: number }) {
  const x = Math.random() * 100 - 50;
  const colors = ["#00d4ff", "#22c55e", "#a855f7", "#f59e0b", "#ef4444"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const size = 4 + Math.random() * 6;
  return (
    <motion.div
      style={{
        position: "absolute",
        top: "20%",
        left: "50%",
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
      }}
      initial={{ y: 0, x: 0, opacity: 1, scale: 1 }}
      animate={{
        y: [0, -120 - Math.random() * 80],
        x: [0, x + Math.random() * 60 - 30],
        opacity: [1, 1, 0],
        scale: [1, 1, 0.3],
      }}
      transition={{ delay, duration: 1.2 + Math.random() * 0.5, ease: "easeOut" }}
    />
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    weekday: "short", day: "numeric", month: "short",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

export default function SuccessPage() {
  const [, setLocation] = useLocation();
  const [showParticles, setShowParticles] = useState(true);

  const bookingId = Number(sessionStorage.getItem("lastBookingId"));
  const { data: booking, isLoading } = useGetBooking(bookingId, {
    query: { enabled: !!bookingId, queryKey: getGetBookingQueryKey(bookingId) }
  });

  useEffect(() => {
    const t = setTimeout(() => setShowParticles(false), 2000);
    return () => clearTimeout(t);
  }, []);

  const b = booking as {
    id: number; parkingSpotName: string; parkingSpotAddress: string;
    startTime: string; endTime: string; totalHours: number; totalAmount: number;
    vehicleNumber: string; paymentMethod: string; status: string;
  } | undefined;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Confetti particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {showParticles && Array.from({ length: 40 }).map((_, i) => (
          <Particle key={i} delay={i * 0.04} />
        ))}
      </div>

      {/* Glow circle */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="relative mb-8"
      >
        <div className="absolute inset-0 rounded-full bg-green-500/20 blur-2xl scale-150" />
        <div className="relative w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/50 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring", damping: 12 }}
          >
            <CheckCircle className="size-12 text-green-400" />
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
        <p className="text-muted-foreground">Your parking slot has been reserved successfully</p>
        {b && (
          <div className="mt-2 inline-flex items-center gap-2 bg-green-500/10 text-green-400 text-sm px-3 py-1 rounded-full border border-green-500/30">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Booking #{b.id} confirmed
          </div>
        )}
      </motion.div>

      {/* Booking Details Card */}
      {!isLoading && b && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-md bg-card border border-border rounded-3xl p-5 mb-6 shadow-2xl"
        >
          <div className="flex items-start gap-3 mb-4 pb-4 border-b border-border">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="size-5 text-primary" />
            </div>
            <div>
              <div className="font-semibold">{b.parkingSpotName}</div>
              <div className="text-xs text-muted-foreground">{b.parkingSpotAddress}</div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { icon: Clock, label: "Check-in", value: formatTime(b.startTime) },
              { icon: Clock, label: "Check-out", value: formatTime(b.endTime) },
              { icon: Car, label: "Vehicle", value: b.vehicleNumber },
              { icon: IndianRupee, label: "Amount Paid", value: `₹${b.totalAmount}`, highlight: true },
            ].map(({ icon: Icon, label, value, highlight }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Icon className="size-4" />
                  {label}
                </div>
                <span className={`font-medium ${highlight ? "text-primary text-base font-bold" : ""}`}>{value}</span>
              </div>
            ))}
          </div>

          {/* QR Placeholder */}
          <div className="mt-4 pt-4 border-t border-border">
            <div className="bg-secondary rounded-xl p-4 flex items-center justify-center">
              <div className="grid grid-cols-8 grid-rows-8 gap-0.5 w-24 h-24">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-full h-full rounded-sm ${Math.random() > 0.5 ? "bg-foreground" : "bg-transparent"}`}
                  />
                ))}
              </div>
              <div className="ml-4 text-center">
                <div className="text-xs text-muted-foreground mb-1">Booking QR</div>
                <div className="font-mono text-sm font-bold">#{b.id.toString().padStart(6, "0")}</div>
                <div className="text-xs text-muted-foreground mt-1">{b.paymentMethod.toUpperCase()}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {isLoading && (
        <div className="w-full max-w-md h-48 bg-card border border-border rounded-3xl animate-pulse mb-6" />
      )}

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="w-full max-w-md space-y-3"
      >
        <Button
          onClick={() => setLocation("/map")}
          className="w-full h-12 gap-2 shadow-[0_0_20px_hsl(var(--primary)/0.3)]"
          data-testid="button-back-to-map"
        >
          <Home className="size-4" />
          Back to Map
        </Button>
        <Button
          variant="outline"
          onClick={() => setLocation("/my-bookings")}
          className="w-full h-12 gap-2"
          data-testid="button-view-bookings"
        >
          <List className="size-4" />
          View My Bookings
        </Button>
      </motion.div>
    </motion.div>
  );
}

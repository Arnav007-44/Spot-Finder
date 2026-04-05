import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, Car, IndianRupee, MapPin, CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useListBookings, getListBookingsQueryKey } from "@workspace/api-client-react";
import { getUser } from "../lib/auth";

const statusConfig = {
  confirmed: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10 border-green-500/30", label: "Confirmed" },
  pending: { icon: AlertCircle, color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30", label: "Pending" },
  cancelled: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30", label: "Cancelled" },
  completed: { icon: CheckCircle, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30", label: "Completed" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

type Booking = {
  id: number;
  parkingSpotName: string;
  parkingSpotAddress: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  totalAmount: number;
  vehicleNumber: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

export default function MyBookingsPage() {
  const [, setLocation] = useLocation();
  const user = getUser();

  const { data: bookings = [], isLoading } = useListBookings(
    { userId: user?.userId },
    { query: { queryKey: getListBookingsQueryKey({ userId: user?.userId }) } }
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 overflow-y-auto">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-1">My Bookings</h1>
        <p className="text-muted-foreground text-sm">Your parking history</p>
      </div>

      <div className="px-4 pb-8">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-card border border-border rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (bookings as Booking[]).length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-secondary flex items-center justify-center mb-4">
              <Car className="size-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No bookings yet</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-48">
              Find a parking spot on the map and make your first booking.
            </p>
            <Button onClick={() => setLocation("/map")} className="gap-2">
              <MapPin className="size-4" />
              Find Parking
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {(bookings as Booking[]).map((booking, i) => {
                const status = statusConfig[booking.status as keyof typeof statusConfig] || statusConfig.confirmed;
                const StatusIcon = status.icon;
                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="bg-card border border-border rounded-2xl p-4 hover:border-primary/30 transition-colors"
                    data-testid={`card-booking-${booking.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0 mr-3">
                        <h3 className="font-semibold text-sm truncate">{booking.parkingSpotName}</h3>
                        <p className="text-xs text-muted-foreground truncate">{booking.parkingSpotAddress}</p>
                      </div>
                      <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border shrink-0 ${status.bg} ${status.color}`}>
                        <StatusIcon className="size-3" />
                        {status.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="bg-secondary/50 rounded-xl p-2">
                        <div className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                          <Calendar className="size-3" /> Check-in
                        </div>
                        <div className="text-xs font-medium">{formatDate(booking.startTime)}</div>
                        <div className="text-xs text-primary">{formatTime(booking.startTime)}</div>
                      </div>
                      <div className="bg-secondary/50 rounded-xl p-2">
                        <div className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                          <Calendar className="size-3" /> Check-out
                        </div>
                        <div className="text-xs font-medium">{formatDate(booking.endTime)}</div>
                        <div className="text-xs text-primary">{formatTime(booking.endTime)}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                      <span className="flex items-center gap-1">
                        <Car className="size-3" />
                        {booking.vehicleNumber}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {booking.totalHours}h
                      </span>
                      <span className="flex items-center gap-1 text-primary font-semibold">
                        <IndianRupee className="size-3" />
                        {booking.totalAmount}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

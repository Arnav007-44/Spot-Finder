import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, MapPin, Clock, IndianRupee, Car, CreditCard, Smartphone, Wallet, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateBooking } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListBookingsQueryKey, getGetParkingSummaryQueryKey, getListParkingSpotsQueryKey } from "@workspace/api-client-react";

type PendingBooking = {
  parkingSpotId: number;
  parkingSpotName: string;
  parkingSpotAddress: string;
  pricePerHour: number;
  startTime: string;
  endTime: string;
  totalHours: number;
  totalAmount: number;
  userId: string;
  userName: string;
};

const paymentMethods = [
  { id: "upi", label: "UPI", icon: Smartphone, desc: "Google Pay, PhonePe, Paytm" },
  { id: "card", label: "Card", icon: CreditCard, desc: "Credit or Debit Card" },
  { id: "wallet", label: "Wallet", icon: Wallet, desc: "ParkEase Wallet" },
];

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric", month: "short",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createBooking = useCreateBooking();

  const rawPending = sessionStorage.getItem("pendingBooking");
  const pending: PendingBooking | null = rawPending ? JSON.parse(rawPending) : null;

  const [vehicleNumber, setVehicleNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!pending) return;
    if (!vehicleNumber.trim()) {
      setError("Please enter your vehicle number");
      return;
    }
    setError("");

    createBooking.mutate(
      {
        data: {
          parkingSpotId: pending.parkingSpotId,
          userId: pending.userId,
          userName: pending.userName,
          startTime: pending.startTime,
          endTime: pending.endTime,
          vehicleNumber: vehicleNumber.toUpperCase().trim(),
          paymentMethod,
        },
      },
      {
        onSuccess: (booking) => {
          const b = booking as { id: number };
          sessionStorage.setItem("lastBookingId", String(b.id));
          sessionStorage.removeItem("pendingBooking");
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetParkingSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListParkingSpotsQueryKey() });
          setLocation("/success");
        },
        onError: (err: unknown) => {
          const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Booking failed. Please try again.";
          setError(message);
        },
      }
    );
  };

  if (!pending) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-muted-foreground">No booking in progress.</p>
        <Button onClick={() => setLocation("/map")}>Go to Map</Button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 overflow-y-auto pb-8">
      <div className="px-4 pt-4">
        <button
          onClick={() => setLocation(`/parking/${pending.parkingSpotId}`)}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors mb-4 text-sm"
          data-testid="button-back-payment"
        >
          <ChevronLeft className="size-4" />
          Back
        </button>

        <h1 className="text-2xl font-bold mb-1">Confirm Booking</h1>
        <p className="text-muted-foreground text-sm mb-6">Review your booking details and complete payment</p>
      </div>

      <div className="px-4 space-y-4">
        {/* Booking Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-4"
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Booking Summary</h3>
          
          <div className="flex items-start gap-3 mb-4 pb-4 border-b border-border">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="size-5 text-primary" />
            </div>
            <div>
              <div className="font-semibold">{pending.parkingSpotName}</div>
              <div className="text-xs text-muted-foreground">{pending.parkingSpotAddress}</div>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              { icon: Clock, label: "From", value: formatTime(pending.startTime) },
              { icon: Clock, label: "Until", value: formatTime(pending.endTime) },
              { icon: Car, label: "Duration", value: `${pending.totalHours} hours` },
              { icon: IndianRupee, label: "Rate", value: `₹${pending.pricePerHour}/hr` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Icon className="size-4" />
                  {label}
                </div>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
            <span className="font-semibold">Total Amount</span>
            <motion.span
              key={pending.totalAmount}
              initial={{ scale: 1.1, color: "hsl(var(--primary))" }}
              animate={{ scale: 1, color: "hsl(var(--primary))" }}
              className="text-xl font-bold text-primary"
            >
              ₹{pending.totalAmount}
            </motion.span>
          </div>
        </motion.div>

        {/* Vehicle Number */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-2xl p-4"
        >
          <Label htmlFor="vehicle" className="text-sm font-medium mb-2 block">Vehicle Number</Label>
          <Input
            id="vehicle"
            placeholder="e.g. MH02 AB 1234"
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
            className="bg-secondary border-border h-11 font-mono tracking-wider uppercase"
            data-testid="input-vehicle-number"
          />
        </motion.div>

        {/* Payment Method */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-2xl p-4"
        >
          <h3 className="text-sm font-medium mb-3">Payment Method</h3>
          <div className="space-y-2">
            {paymentMethods.map((method, i) => (
              <motion.button
                key={method.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setPaymentMethod(method.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                  paymentMethod === method.id
                    ? "border-primary bg-primary/10"
                    : "border-border bg-secondary/30 hover:bg-secondary/60"
                }`}
                data-testid={`button-payment-${method.id}`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${paymentMethod === method.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                  <method.icon className="size-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{method.label}</div>
                  <div className="text-xs text-muted-foreground">{method.desc}</div>
                </div>
                {paymentMethod === method.id && (
                  <CheckCircle className="size-5 text-primary shrink-0" />
                )}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-3 rounded-xl"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confirm Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          whileTap={{ scale: 0.97 }}
        >
          <Button
            onClick={handleConfirm}
            disabled={createBooking.isPending}
            className="w-full h-13 text-base font-semibold gap-2 shadow-[0_0_20px_hsl(var(--primary)/0.3)] hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)] transition-all"
            data-testid="button-confirm-payment"
          >
            {createBooking.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <CheckCircle className="size-4" />
                Confirm & Pay ₹{pending.totalAmount}
              </>
            )}
          </Button>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground pb-4">
          By confirming, you agree to our terms. Payment is processed securely.
        </p>
      </div>
    </motion.div>
  );
}

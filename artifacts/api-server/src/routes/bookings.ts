import { Router } from "express";
import { db, bookingsTable, parkingSpotsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  CreateBookingBody,
  GetBookingParams,
  ListBookingsQueryParams,
} from "@workspace/api-zod";

const router = Router();

function formatBooking(
  b: typeof bookingsTable.$inferSelect,
  spot?: typeof parkingSpotsTable.$inferSelect | null
) {
  return {
    id: b.id,
    parkingSpotId: b.parkingSpotId,
    parkingSpotName: spot?.name ?? "",
    parkingSpotAddress: spot?.address ?? "",
    userId: b.userId,
    userName: b.userName,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    totalHours: Number(b.totalHours),
    totalAmount: Number(b.totalAmount),
    status: b.status,
    vehicleNumber: b.vehicleNumber,
    paymentMethod: b.paymentMethod,
    createdAt: b.createdAt.toISOString(),
  };
}

// GET /api/bookings/recent — must be before /:id
router.get("/bookings/recent", async (req, res) => {
  try {
    const bookings = await db
      .select()
      .from(bookingsTable)
      .orderBy(desc(bookingsTable.createdAt))
      .limit(10);

    const spotIds = [...new Set(bookings.map((b) => b.parkingSpotId))];
    const spots = spotIds.length
      ? await db
          .select()
          .from(parkingSpotsTable)
          .where(sql`${parkingSpotsTable.id} = ANY(${spotIds})`)
      : [];
    const spotMap = Object.fromEntries(spots.map((s) => [s.id, s]));

    res.json(bookings.map((b) => formatBooking(b, spotMap[b.parkingSpotId])));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch recent bookings");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/bookings
router.get("/bookings", async (req, res) => {
  const parsed = ListBookingsQueryParams.safeParse(req.query);
  const userId = parsed.success ? parsed.data.userId : undefined;

  try {
    const query = db.select().from(bookingsTable).orderBy(desc(bookingsTable.createdAt));

    const bookings = userId
      ? await db
          .select()
          .from(bookingsTable)
          .where(eq(bookingsTable.userId, userId))
          .orderBy(desc(bookingsTable.createdAt))
      : await query;

    const spotIds = [...new Set(bookings.map((b) => b.parkingSpotId))];
    const spots = spotIds.length
      ? await db
          .select()
          .from(parkingSpotsTable)
          .where(sql`${parkingSpotsTable.id} = ANY(${spotIds})`)
      : [];
    const spotMap = Object.fromEntries(spots.map((s) => [s.id, s]));

    res.json(bookings.map((b) => formatBooking(b, spotMap[b.parkingSpotId])));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch bookings");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/bookings
router.post("/bookings", async (req, res) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { parkingSpotId, userId, userName, startTime, endTime, vehicleNumber, paymentMethod } =
    parsed.data;

  try {
    const [spot] = await db
      .select()
      .from(parkingSpotsTable)
      .where(eq(parkingSpotsTable.id, parkingSpotId));

    if (!spot) {
      res.status(404).json({ error: "Parking spot not found" });
      return;
    }

    if (spot.availableSlots <= 0) {
      res.status(400).json({ error: "No available slots at this parking spot" });
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const totalHours = Math.max(
      0.5,
      Math.round(((end.getTime() - start.getTime()) / (1000 * 60 * 60)) * 10) / 10
    );
    const totalAmount = Math.round(totalHours * Number(spot.pricePerHour) * 100) / 100;

    // Reduce available slots
    await db
      .update(parkingSpotsTable)
      .set({ availableSlots: spot.availableSlots - 1 })
      .where(eq(parkingSpotsTable.id, parkingSpotId));

    const [booking] = await db
      .insert(bookingsTable)
      .values({
        parkingSpotId,
        userId,
        userName,
        startTime: start,
        endTime: end,
        totalHours: String(totalHours),
        totalAmount: String(totalAmount),
        status: "confirmed",
        vehicleNumber,
        paymentMethod,
      })
      .returning();

    res.status(201).json(formatBooking(booking, spot));
  } catch (err) {
    req.log.error({ err }, "Failed to create booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/bookings/:id
router.get("/bookings/:id", async (req, res) => {
  const parsed = GetBookingParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const [booking] = await db
      .select()
      .from(bookingsTable)
      .where(eq(bookingsTable.id, parsed.data.id));

    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    const [spot] = await db
      .select()
      .from(parkingSpotsTable)
      .where(eq(parkingSpotsTable.id, booking.parkingSpotId));

    res.json(formatBooking(booking, spot));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

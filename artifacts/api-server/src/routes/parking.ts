import { Router } from "express";
import { db, parkingSpotsTable, bookingsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  GetParkingSpotParams,
} from "@workspace/api-zod";

const router = Router();

// GET /api/parking-spots/summary — must be before /:id
router.get("/parking-spots/summary", async (req, res) => {
  try {
    const spots = await db.select().from(parkingSpotsTable);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const bookingCount = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(bookingsTable)
      .where(sql`${bookingsTable.createdAt} >= ${todayStart}`);

    const totalSlots = spots.reduce((acc, s) => acc + s.totalSlots, 0);
    const availableSlots = spots.reduce((acc, s) => acc + s.availableSlots, 0);
    const availableSpots = spots.filter((s) => s.availableSlots > 0).length;
    const avgPrice =
      spots.length > 0
        ? spots.reduce((acc, s) => acc + Number(s.pricePerHour), 0) / spots.length
        : 0;

    res.json({
      totalSpots: spots.length,
      availableSpots,
      totalSlots,
      availableSlots,
      averagePrice: Math.round(avgPrice * 100) / 100,
      totalBookingsToday: bookingCount[0]?.count ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch parking summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/parking-spots
router.get("/parking-spots", async (req, res) => {
  try {
    const spots = await db.select().from(parkingSpotsTable);
    res.json(
      spots.map((s) => ({
        ...s,
        lat: Number(s.lat),
        lng: Number(s.lng),
        pricePerHour: Number(s.pricePerHour),
        amenities: JSON.parse(s.amenities || "[]"),
        createdAt: s.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch parking spots");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/parking-spots/:id
router.get("/parking-spots/:id", async (req, res) => {
  const parsed = GetParkingSpotParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  try {
    const [spot] = await db
      .select()
      .from(parkingSpotsTable)
      .where(eq(parkingSpotsTable.id, parsed.data.id));

    if (!spot) {
      res.status(404).json({ error: "Parking spot not found" });
      return;
    }

    res.json({
      ...spot,
      lat: Number(spot.lat),
      lng: Number(spot.lng),
      pricePerHour: Number(spot.pricePerHour),
      amenities: JSON.parse(spot.amenities || "[]"),
      createdAt: spot.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch parking spot");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

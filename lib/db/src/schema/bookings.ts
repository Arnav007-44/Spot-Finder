import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { parkingSpotsTable } from "./parkingSpots";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  parkingSpotId: integer("parking_spot_id").notNull().references(() => parkingSpotsTable.id),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  totalHours: numeric("total_hours", { precision: 6, scale: 2 }).notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("confirmed"),
  vehicleNumber: text("vehicle_number").notNull(),
  paymentMethod: text("payment_method").notNull().default("upi"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;

# ParkEase Mumbai — Parking Management System

## Overview

A full-stack parking management web app for Mumbai. Users can log in, view an interactive map with real-time parking spot availability, book slots with time pickers, pay, and see booking history.

## Stack

- **Frontend**: React + Vite (artifacts/parking-app), Tailwind CSS, Framer Motion, Leaflet (react-leaflet)
- **Backend**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM (lib/db)
- **Monorepo**: pnpm workspaces
- **API codegen**: Orval (from OpenAPI spec in lib/api-spec/openapi.yaml)
- **Auth**: Mock localStorage auth (email + password, any combo works)
- **Node.js version**: 24
- **TypeScript version**: 5.9

## App Pages

- `/` → redirects to `/login` or `/map`
- `/login` — Login & Register with animated tab switch
- `/map` — Full-screen Leaflet map of Mumbai with green/red markers, draggable bottom sheet, search
- `/parking/:id` — Parking spot details, time picker, live price calculation, Book Now button
- `/payment` — Booking summary, vehicle number, payment method selector, Confirm & Pay
- `/success` — Confetti animation, QR code display, booking confirmation
- `/my-bookings` — User's booking history with status badges

## Database Tables

- `parking_spots` — id, name, address, lat, lng, total_slots, available_slots, price_per_hour, open_time, close_time, amenities (JSON string), created_at
- `bookings` — id, parking_spot_id, user_id, user_name, start_time, end_time, total_hours, total_amount, status, vehicle_number, payment_method, created_at

## API Routes

- `GET /api/parking-spots` — List all parking spots
- `GET /api/parking-spots/summary` — Stats summary (totals, available, avg price)
- `GET /api/parking-spots/:id` — Get one spot
- `GET /api/bookings?userId=...` — List user's bookings
- `POST /api/bookings` — Create booking (reduces available slots)
- `GET /api/bookings/:id` — Get one booking
- `GET /api/bookings/recent` — Recent 10 bookings

## Key Commands

- `pnpm run typecheck` — full typecheck
- `pnpm run build` — build all
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/api-server run dev` — run API server
- `pnpm --filter @workspace/parking-app run dev` — run frontend

## Sample Data

10 real Mumbai parking spots seeded: Nariman Point, BKC, Churchgate, Lower Parel, Andheri West, Juhu Beach, Dadar, Worli Sea Face, Kurla West, Colaba Causeway.

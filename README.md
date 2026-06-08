# AeroBook - Premium Slot Booking Service

A complete, working, timezone-aware, high-concurrency Slot Booking Service built with **Next.js 15 (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, and **NextAuth.js (Credentials Provider)**.

Designed for maximum performance and pristine user experience with **Tailwind CSS** and customized glassmorphic components.

---

## Setup & Running Locally

Follow these quick commands to spin up the database, seed it, and launch the development server:

```bash
# 1. Install dependencies (React 19 compatible)
npm install --legacy-peer-deps

# 2. Setup your local PostgreSQL Database
# Ensure PostgreSQL is running locally. The default credentials in `.env` are configured for username: `postgres` and password: `root`.
# Update the DATABASE_URL in `.env` if your local Postgres instance requires different credentials.
npx prisma migrate dev --name init

# 3. Seed the Database
# Generates 3 Providers, 10 Users, and 50 future slots spanning the next 7 days.
npm run seed

# 4. Start the Development Server
npm run dev
```

---

## Core Features

- **Double-Booking Prevention**: Atomically protected slot acquisition using PostgreSQL row-level locks via Prisma transactions (`$transaction`).
- **Dynamic Timezone Synchronization**: All date-times are stored in UTC inside PostgreSQL. The UI automatically resolves and converts UTC times into the user's preferred local timezone.
- **Provider Workflows**: Dedicated dashboards to view availability stats (Total/Booked/Available), create slots in local time, and delete unbooked future slots.
- **User Workflows**: Interactive dashboards to view available slots with date-based filtering and cursor-free pagination, book slots, view bookings, cancel slots, and reschedule slots.
- **Authentication**: NextAuth/Auth.js credentials provider using custom session/JWT callbacks to store user roles and timezone preferences.

---

## Database Design

### User Model
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (Unique String)
- `password` (Hashed String)
- `role` (Enum: `USER`, `PROVIDER`)
- `timezone` (String, default: "UTC")
- `createdAt` (DateTime)

### Slot Model
- `id` (UUID, Primary Key)
- `providerId` (ForeignKey referencing User)
- `startTime` (DateTime, stored in UTC)
- `endTime` (DateTime, stored in UTC)
- `isBooked` (Boolean, default: false)
- `createdAt` (DateTime)

### Booking Model
- `id` (UUID, Primary Key)
- `slotId` (ForeignKey referencing Slot)
- `userId` (ForeignKey referencing User)
- `status` (Enum: `ACTIVE`, `CANCELLED`, default: `ACTIVE`)
- `createdAt` (DateTime)

---

## Timezone Handling

1. **Storage**: All slot start and end times are sent to the backend and stored in PostgreSQL as UTC.
2. **Detection**: The UI uses `Intl.DateTimeFormat().resolvedOptions().timeZone` to detect the user's browser timezone upon registration/session login.
3. **Display & Conversions**:
   - `convertUTCToLocal()`: Converts UTC dates received from the API into local date-times for correct client display using `date-fns-tz`'s `toZonedTime`.
   - `convertLocalToUTC()`: Converts local selected slot times into UTC Dates before submitting to the database using `date-fns-tz`'s `fromZonedTime`.
   - The user can toggle their display timezone on-the-fly directly in the navigation bar dropdown, which updates the NextAuth session and refreshes all dates dynamically.

---

## Booking Concurrency Logic

To guarantee that a slot is never booked twice concurrently (double booking), the application enforces a strict isolation layer when creating bookings:
1. **Database Lock**: We execute the booking flow in an interactive Prisma Transaction: `await prisma.$transaction(async (tx) => { ... })`.
2. **Atomicity**:
   - The slot is fetched. If it is already booked (`isBooked: true`), we throw an error.
   - We update the Slot record (`isBooked: true`). In PostgreSQL, this update query acquires a row-level write lock.
   - Any concurrent request attempting to update or book the same slot row will block. Once the first transaction completes and commits, the blocked transaction resumes, reads the updated `isBooked = true`, and fails gracefully.
3. **Rollback**: If any step in the transaction fails, Prisma rolls back the entire block, ensuring the slot remains unbooked.

---

## Future Improvements

- **OAuth 2.0 Integration**: Add Google or Outlook calendar sync to prevent overlapping with external meetings.
- **Batch Slot Generation**: Let providers define a recurring rule (e.g., "every Monday 9 AM - 5 PM every 30 mins") and generate slots in batch.
- **Email Notifications**: Integrate SendGrid or AWS SES to send confirmation emails and calendar attachments (.ics files) on booking, cancellation, or rescheduling.
- **Analytics Dashboard**: Add chart visualizations showing busiest days, booking rates, and completion percentages.

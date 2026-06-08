# Architectural Decisions - AeroBook

This document outlines the key technical decisions made during the design and implementation of AeroBook.

---

## 1. Why Next.js (15 App Router)?
Next.js provides a unified full-stack model where React Server Components, client-side views, and API route handlers sit under a single code tree. This eliminates the need for separate frontend/backend repositories, simplifies deployment, provides instant routing, and speeds up initial page load through optimized bundlers.

## 2. Why Prisma ORM?
Prisma provides type-safe query building and automated migrations based on a clean schema file. Rather than writing raw SQL strings that are prone to syntax bugs, Prisma compile-time type-safety ensures that queries are verified at build time. It handles relations and transactions cleanly, which is critical for booking systems.

## 3. Why PostgreSQL?
Scheduling applications require strong data consistency, ACID compliance, and relational capabilities. PostgreSQL is the industry standard for relational databases. It supports row-level locking during update operations (critical for concurrency) and provides robust performance indices for datetime fields.

## 4. Why NextAuth.js / Auth.js?
NextAuth handles secure session management, CSRF protection, and JWT handling out of the box. Using the Credentials Provider allows the application to authenticate custom users securely inside the PostgreSQL database using hashed passwords (`bcryptjs`) without needing complex OAuth setups for local review.

## 5. Why UTC Storage?
Storing dates in UTC inside the database is a non-negotiable scheduling best practice. It establishes a single source of truth. If a provider in New York and a client in London schedule a meeting, storing the time in UTC ensures that both see the correct representation in their local offset, preventing time drift and offsets related to Daylight Saving Time (DST).

## 6. Why Prisma Transaction?
A scheduling service has a strict business rule: **a slot can only be booked once**. Under concurrent requests, two users could click "Book" at the same millisecond. Using Prisma's interactive transaction (`prisma.$transaction`) ensures that check-and-write operations are atomic. The first request to update the Slot acquires a write lock on the row, forcing the second concurrent request to wait until the lock is released. When the second request resumes, it reads the updated state and fails gracefully.

---

## What I Would Improve With More Time

1. **Database-Level Unique Constraints**: I would add a conditional unique index on `Booking` (`slotId` and `status === 'ACTIVE'`) at the database level to provide a second layer of defense.
2. **Calendar Integration**: Syncing slots directly with Google Calendar/Microsoft Outlook via OAuth to handle external conflicts.
3. **Advanced Concurrency Testing**: I would write a load-test script using tools like K6 to simulate hundreds of concurrent booking attempts on a single slot.
4. **Timezone Autodetect & Prompt**: Automatically prompting the user if their system timezone differs from their registered timezone to keep their profile current.

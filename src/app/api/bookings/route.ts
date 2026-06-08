import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { BookingSchema } from '@/validations';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'USER') {
      return NextResponse.json({ message: 'Unauthorized. User role required.' }, { status: 401 });
    }

    const body = await req.json();
    const validated = BookingSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { message: 'Validation failed', errors: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { slotId } = validated.data;

    try {
      /**
       * INTERVIEW DETAIL: PREVENTING DOUBLE BOOKING
       * We use a Prisma Transaction ($transaction) to ensure that the check-and-update
       * operations run atomically. 
       * When a transaction updates the Slot (marking isBooked: true), PostgreSQL
       * acquires a write lock on that Slot row. Any concurrent transaction trying
       * to write or update the same Slot row will block until this transaction commits.
       * Once it commits, the concurrent transaction resumes, reads the updated state
       * (isBooked = true), and throws the 'Slot is already booked' error.
       */
      const booking = await prisma.$transaction(async (tx) => {
        // 1. Check if the slot exists
        const slot = await tx.slot.findUnique({
          where: { id: slotId },
        });

        if (!slot) {
          throw new Error('Slot does not exist.');
        }

        // 2. Check if the slot is already booked
        if (slot.isBooked) {
          throw new Error('This slot is already booked.');
        }

        // 3. Mark slot as booked
        await tx.slot.update({
          where: { id: slotId },
          data: { isBooked: true },
        });

        // 4. Create the booking
        const newBooking = await tx.booking.create({
          data: {
            slotId,
            userId: session.user.id,
            status: 'ACTIVE',
          },
        });

        return newBooking;
      });

      return NextResponse.json(
        { booking, message: 'Slot booked successfully.' },
        { status: 201 }
      );
    } catch (txError: unknown) {
      const message = txError instanceof Error ? txError.message : 'Booking transaction failed.';
      return NextResponse.json(
        { message },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Booking creation error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while booking the slot.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role === 'PROVIDER') {
      const bookings = await prisma.booking.findMany({
        where: {
          slot: {
            providerId: session.user.id,
          },
        },
        include: {
          slot: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              timezone: true,
            },
          },
        },
        orderBy: {
          slot: {
            startTime: 'asc',
          },
        },
      });
      return NextResponse.json({ bookings });
    } else {
      const bookings = await prisma.booking.findMany({
        where: {
          userId: session.user.id,
        },
        include: {
          slot: {
            include: {
              provider: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: {
          slot: {
            startTime: 'asc',
          },
        },
      });
      return NextResponse.json({ bookings });
    }
  } catch (error) {
    console.error('Fetch bookings error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while fetching bookings.' },
      { status: 500 }
    );
  }
}


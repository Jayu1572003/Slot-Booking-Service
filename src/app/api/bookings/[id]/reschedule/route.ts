import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { RescheduleSchema } from '@/validations';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'USER') {
      return NextResponse.json({ message: 'Unauthorized. User role required.' }, { status: 401 });
    }

    const { id: bookingId } = await params;

    const body = await req.json();
    const validated = RescheduleSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { message: 'Validation failed', errors: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { newSlotId } = validated.data;

    try {
      const updatedBooking = await prisma.$transaction(async (tx) => {
        // 1. Fetch the active booking
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: { slot: true },
        });

        if (!booking) {
          throw new Error('Booking not found.');
        }

        // 2. Ensure booking ownership
        if (booking.userId !== session.user.id) {
          throw new Error('Unauthorized. You can only manage your own bookings.');
        }

        if (booking.status !== 'ACTIVE') {
          throw new Error('Only active bookings can be rescheduled.');
        }

        // 3. Fetch the new slot
        const newSlot = await tx.slot.findUnique({
          where: { id: newSlotId },
        });

        if (!newSlot) {
          throw new Error('Target slot does not exist.');
        }

        if (newSlot.isBooked) {
          throw new Error('Target slot is already booked.');
        }

        if (new Date(newSlot.startTime) <= new Date()) {
          throw new Error('Cannot reschedule to a past slot.');
        }

        // 4. Release the old slot
        await tx.slot.update({
          where: { id: booking.slotId },
          data: { isBooked: false },
        });

        // 5. Reserve the new slot
        await tx.slot.update({
          where: { id: newSlotId },
          data: { isBooked: true },
        });

        // 6. Update the booking to reference the new slot
        const updated = await tx.booking.update({
          where: { id: bookingId },
          data: { slotId: newSlotId },
        });

        return updated;
      });

      return NextResponse.json({
        booking: updatedBooking,
        message: 'Booking rescheduled successfully.',
      });
    } catch (txError: unknown) {
      const message = txError instanceof Error ? txError.message : 'Rescheduling transaction failed.';
      return NextResponse.json(
        { message },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Reschedule booking error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while rescheduling the booking.' },
      { status: 500 }
    );
  }
}

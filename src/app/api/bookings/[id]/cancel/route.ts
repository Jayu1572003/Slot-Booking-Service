import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'USER') {
      return NextResponse.json({ message: 'Unauthorized. User role required.' }, { status: 401 });
    }

    const { id: bookingId } = await params;

    try {
      const updatedBooking = await prisma.$transaction(async (tx) => {
        // 1. Fetch booking with its associated slot
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: { slot: true },
        });

        if (!booking) {
          throw new Error('Booking not found.');
        }

        // 2. Security: Ensure user only manages their own bookings
        if (booking.userId !== session.user.id) {
          throw new Error('Unauthorized. You can only manage your own bookings.');
        }

        // 3. Verify booking is active
        if (booking.status === 'CANCELLED') {
          throw new Error('Booking is already cancelled.');
        }

        // 4. Update booking status to CANCELLED
        const cancelled = await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'CANCELLED' },
        });

        // 5. Release the slot back to available
        await tx.slot.update({
          where: { id: booking.slotId },
          data: { isBooked: false },
        });

        return cancelled;
      });

      return NextResponse.json({
        booking: updatedBooking,
        message: 'Booking cancelled successfully.',
      });
    } catch (txError: unknown) {
      const message = txError instanceof Error ? txError.message : 'Cancellation transaction failed.';
      return NextResponse.json(
        { message },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Cancel booking error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while cancelling the booking.' },
      { status: 500 }
    );
  }
}

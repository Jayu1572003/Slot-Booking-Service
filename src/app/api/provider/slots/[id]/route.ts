import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'PROVIDER') {
      return NextResponse.json({ message: 'Unauthorized. Provider role required.' }, { status: 401 });
    }

    const { id } = await params;

    // Find the slot
    const slot = await prisma.slot.findUnique({
      where: { id },
    });

    if (!slot) {
      return NextResponse.json({ message: 'Slot not found.' }, { status: 404 });
    }

    // Verify ownership
    if (slot.providerId !== session.user.id) {
      return NextResponse.json({ message: 'Unauthorized. You do not own this slot.' }, { status: 403 });
    }

    // Verify it is a future slot
    if (new Date(slot.startTime) <= new Date()) {
      return NextResponse.json({ message: 'Cannot delete past slots.' }, { status: 400 });
    }

    // Verify it is not booked
    if (slot.isBooked) {
      return NextResponse.json({ message: 'Cannot delete a booked slot.' }, { status: 400 });
    }

    // Delete the slot
    await prisma.slot.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Slot deleted successfully.' });
  } catch (error) {
    console.error('Delete slot error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while deleting the slot.' },
      { status: 500 }
    );
  }
}

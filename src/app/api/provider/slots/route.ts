import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { SlotSchema } from '@/validations';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'PROVIDER') {
      return NextResponse.json({ message: 'Unauthorized. Provider role required.' }, { status: 401 });
    }

    const body = await req.json();
    const validated = SlotSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { message: 'Validation failed', errors: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { startTime, endTime } = validated.data;

    // Check for overlapping availability slots for this provider
    const overlappingSlot = await prisma.slot.findFirst({
      where: {
        providerId: session.user.id,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (overlappingSlot) {
      return NextResponse.json(
        { message: 'A slot already overlaps with this time range.' },
        { status: 409 }
      );
    }

    // Create the slot
    const slot = await prisma.slot.create({
      data: {
        providerId: session.user.id,
        startTime,
        endTime,
        isBooked: false,
      },
    });

    return NextResponse.json(
      { slot, message: 'Slot created successfully.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create slot error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while creating the slot.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'PROVIDER') {
      return NextResponse.json({ message: 'Unauthorized. Provider role required.' }, { status: 401 });
    }

    const slots = await prisma.slot.findMany({
      where: {
        providerId: session.user.id,
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    return NextResponse.json({ slots });
  } catch (error) {
    console.error('Fetch provider slots error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while fetching slots.' },
      { status: 500 }
    );
  }
}


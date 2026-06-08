import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { startOfDay, endOfDay, parseISO } from 'date-fns';
import { convertLocalToUTC } from '@/lib/timezone';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date'); // Format: YYYY-MM-DD
    const timezone = searchParams.get('timezone') || session.user.timezone || 'UTC';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const skip = (page - 1) * limit;

    // Default to only showing future available slots
    const where: Prisma.SlotWhereInput = {
      isBooked: false,
      startTime: {
        gte: new Date(),
      },
    };

    if (dateStr) {
      // Parse start and end of target day in local time
      const localStart = startOfDay(parseISO(dateStr));
      const localEnd = endOfDay(parseISO(dateStr));

      // Convert local times to UTC dates
      const utcStart = convertLocalToUTC(localStart, timezone);
      const utcEnd = convertLocalToUTC(localEnd, timezone);

      const now = new Date();
      where.startTime = {
        gte: utcStart > now ? utcStart : now,
        lte: utcEnd,
      };
    }

    const total = await prisma.slot.count({ where });

    const slots = await prisma.slot.findMany({
      where,
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
      skip,
      take: limit,
    });

    return NextResponse.json({
      slots,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Fetch slots error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while fetching slots.' },
      { status: 500 }
    );
  }
}

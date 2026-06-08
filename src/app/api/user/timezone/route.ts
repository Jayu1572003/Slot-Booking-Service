import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { timezone } = body;

    if (!timezone || typeof timezone !== 'string') {
      return NextResponse.json({ message: 'Invalid timezone' }, { status: 400 });
    }

    // Update user in DB
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: { timezone },
    });

    return NextResponse.json({
      message: 'Timezone updated successfully.',
      timezone: updatedUser.timezone,
    });
  } catch (error) {
    console.error('Update timezone error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while updating timezone.' },
      { status: 500 }
    );
  }
}

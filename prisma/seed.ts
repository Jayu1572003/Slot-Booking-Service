import { PrismaClient, Role, BookingStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addDays, setHours, setMinutes, startOfDay } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing data...');
  await prisma.booking.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password', 10);

  console.log('Seeding providers...');
  const providersData = [
    { name: 'Dr. Alice Smith', email: 'alice@provider.com', role: Role.PROVIDER, timezone: 'America/New_York' },
    { name: 'Dr. Bob Jones', email: 'bob@provider.com', role: Role.PROVIDER, timezone: 'Europe/London' },
    { name: 'Dr. Charlie Sen', email: 'charlie@provider.com', role: Role.PROVIDER, timezone: 'Asia/Kolkata' },
  ];

  const providers = [];
  for (const p of providersData) {
    const user = await prisma.user.create({
      data: {
        name: p.name,
        email: p.email,
        password: hashedPassword,
        role: p.role,
        timezone: p.timezone,
      },
    });
    providers.push(user);
  }

  console.log('Seeding clients/users...');
  const clients = [];
  for (let i = 1; i <= 10; i++) {
    const timezones = ['America/New_York', 'Europe/London', 'Asia/Kolkata', 'UTC'];
    const tz = timezones[i % timezones.length];
    const user = await prisma.user.create({
      data: {
        name: `Client ${i}`,
        email: `client${i}@test.com`,
        password: hashedPassword,
        role: Role.USER,
        timezone: tz,
      },
    });
    clients.push(user);
  }

  console.log('Seeding 50 future availability slots...');
  // Generate slots for the next 7 days
  let slotCount = 0;
  const targetDays = 7;
  const dailyHours = [9, 11, 14, 16]; // Local times (e.g. 9:00 AM, 11:00 AM, 2:00 PM, 4:00 PM)

  for (let day = 1; day <= targetDays; day++) {
    const targetDate = addDays(new Date(), day);

    for (const provider of providers) {
      for (const hour of dailyHours) {
        if (slotCount >= 50) break;

        // Build local start and end time representation
        const localStart = setMinutes(setHours(startOfDay(targetDate), hour), 0);
        const localEnd = setMinutes(setHours(startOfDay(targetDate), hour + 1), 0);

        // Convert local times to UTC dates based on provider's timezone
        const utcStart = fromZonedTime(localStart, provider.timezone);
        const utcEnd = fromZonedTime(localEnd, provider.timezone);

        // Randomly decide if this slot is already booked (seed about 15 bookings)
        const shouldBook = slotCount < 15;

        const slot = await prisma.slot.create({
          data: {
            providerId: provider.id,
            startTime: utcStart,
            endTime: utcEnd,
            isBooked: shouldBook,
          },
        });

        if (shouldBook) {
          // Assign to a random client
          const client = clients[slotCount % clients.length];
          await prisma.booking.create({
            data: {
              slotId: slot.id,
              userId: client.id,
              status: BookingStatus.ACTIVE,
            },
          });
        }

        slotCount++;
      }
      if (slotCount >= 50) break;
    }
    if (slotCount >= 50) break;
  }

  console.log(`Successfully seeded ${providers.length} providers, ${clients.length} clients, and ${slotCount} slots.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

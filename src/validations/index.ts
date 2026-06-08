import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  role: z.enum(['USER', 'PROVIDER']),
  timezone: z.string().min(1, { message: 'Timezone is required.' }),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const SlotSchema = z.object({
  startTime: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val))
    .refine((date) => !isNaN(date.getTime()) && date > new Date(), {
      message: 'Start time must be in the future.',
    }),
  endTime: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val))
    .refine((date) => !isNaN(date.getTime()), {
      message: 'Invalid end time.',
    }),
}).refine((data) => data.endTime > data.startTime, {
  message: 'End time must be after the start time.',
  path: ['endTime'],
});

export type SlotInput = z.infer<typeof SlotSchema>;

export const BookingSchema = z.object({
  slotId: z.string().uuid({ message: 'Invalid slot ID.' }),
});

export type BookingInput = z.infer<typeof BookingSchema>;

export const RescheduleSchema = z.object({
  newSlotId: z.string().uuid({ message: 'Invalid new slot ID.' }),
});

export type RescheduleInput = z.infer<typeof RescheduleSchema>;

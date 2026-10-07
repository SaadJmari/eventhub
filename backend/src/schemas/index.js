import { z } from 'zod';
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
export const eventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional().nullable(),
  location: z.string().min(1).max(255),
  eventDate: z.coerce.date(),
  maxParticipants: z.coerce.number().int().positive()
});
export const statusEventSchema = z.object({ status: z.enum(['draft', 'published', 'cancelled']) });
export const participantSchema = z.object({
  fullName: z.string().min(1).max(150),
  email: z.string().email(),
  phone: z.string().max(30).optional().nullable()
});
export const registrationSchema = z.object({ eventId: z.string().uuid(), participantId: z.string().uuid() });
export const statusRegSchema = z.object({ status: z.enum(['pending', 'confirmed', 'cancelled']) });
export const userSchema = z.object({
  fullName: z.string().min(1).max(150),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'staff'])
});
import { z } from "zod";

export const ResourceSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  basePrice: z.number().int().nonnegative(),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Resource = z.infer<typeof ResourceSchema>;

export const CreateResourceRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  basePrice: z.number().int().nonnegative().default(0),
});

export type CreateResourceRequest = z.infer<typeof CreateResourceRequestSchema>;

export const UpdateResourceRequestSchema = CreateResourceRequestSchema.partial().extend({
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export type UpdateResourceRequest = z.infer<typeof UpdateResourceRequestSchema>;

export const BookingStatusSchema = z.enum([
  "confirmed",
  "cancelled",
  "pending",
  "completed",
]);

export type BookingStatus = z.infer<typeof BookingStatusSchema>;

export const BookingSchema = z.object({
  id: z.string(),
  userId: z.string(),
  resourceId: z.string(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  status: BookingStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  resource: ResourceSchema.optional(),
  user: z
    .object({
      id: z.string(),
      name: z.string().nullable(),
      email: z.string().email(),
    })
    .optional(),
});

export type Booking = z.infer<typeof BookingSchema>;

export const CreateBookingRequestSchema = z.object({
  resourceId: z.string().min(1),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
});

export type CreateBookingRequest = z.infer<typeof CreateBookingRequestSchema>;

export const BookingListQuerySchema = z.object({
  scope: z.enum(["mine", "tenant"]).default("mine"),
});

export type BookingListQuery = z.infer<typeof BookingListQuerySchema>;

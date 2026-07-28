import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { Role, Tenant } from "@prisma/client";
import {
  Booking,
  BookingListQuerySchema,
  CreateBookingRequestSchema,
  JwtPayload,
} from "@mts/types";
import { CurrentTenant } from "../common/decorators/current-tenant.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { BookingsService } from "./bookings.service";

@Controller("bookings")
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  list(
    @CurrentUser() user: JwtPayload,
    @CurrentTenant() tenant: Tenant,
    @Query(new ZodValidationPipe(BookingListQuerySchema))
    query: ReturnType<typeof BookingListQuerySchema.parse>,
  ): Promise<Booking[]> {
    return this.bookingsService.list(user, tenant, query.scope);
  }

  @Post()
  create(
    @CurrentUser() user: JwtPayload,
    @CurrentTenant() tenant: Tenant,
    @Body(new ZodValidationPipe(CreateBookingRequestSchema))
    body: ReturnType<typeof CreateBookingRequestSchema.parse>,
  ): Promise<Booking> {
    return this.bookingsService.create(user, tenant, body);
  }

  @Patch(":id/cancel")
  cancel(
    @CurrentUser() user: JwtPayload,
    @CurrentTenant() tenant: Tenant,
    @Param("id") id: string,
  ): Promise<Booking> {
    return this.bookingsService.cancel(user, tenant, id);
  }

  @Roles(Role.club_admin, Role.super_admin)
  @Patch(":id/complete")
  complete(
    @CurrentTenant() tenant: Tenant,
    @Param("id") id: string,
  ): Promise<Booking> {
    return this.bookingsService.complete(tenant, id);
  }
}

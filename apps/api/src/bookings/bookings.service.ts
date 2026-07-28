import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus, Role, Tenant } from "@prisma/client";
import {
  Booking,
  CreateBookingRequest,
  JwtPayload,
} from "@mts/types";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    user: JwtPayload,
    tenant: Tenant,
    scope: "mine" | "tenant",
  ): Promise<Booking[]> {
    const isAdmin = user.role === Role.club_admin || user.role === Role.super_admin;

    if (scope === "tenant" && !isAdmin) {
      throw new ForbiddenException("Only admins can list all club bookings");
    }

    const bookings = await this.prisma.booking.findMany({
      where: {
        resource: { tenantId: tenant.id },
        ...(scope === "mine" ? { userId: user.sub } : {}),
      },
      include: {
        resource: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: "desc" },
    });

    return bookings.map((b) => this.toDto(b));
  }

  async create(
    user: JwtPayload,
    tenant: Tenant,
    dto: CreateBookingRequest,
  ): Promise<Booking> {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (!(start < end)) {
      throw new BadRequestException("endTime must be after startTime");
    }

    const resource = await this.prisma.resource.findFirst({
      where: { id: dto.resourceId, tenantId: tenant.id, isActive: true },
    });

    if (!resource) {
      throw new NotFoundException("Resource not found");
    }

    const overlap = await this.prisma.booking.findFirst({
      where: {
        resourceId: resource.id,
        status: { in: [BookingStatus.confirmed, BookingStatus.pending] },
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });

    if (overlap) {
      throw new BadRequestException("This time slot is already booked");
    }

    const status = tenant.requireBookingApproval
      ? BookingStatus.pending
      : BookingStatus.confirmed;

    const booking = await this.prisma.booking.create({
      data: {
        userId: user.sub,
        resourceId: resource.id,
        startTime: start,
        endTime: end,
        status,
      },
      include: {
        resource: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return this.toDto(booking);
  }

  async cancel(user: JwtPayload, tenant: Tenant, id: string): Promise<Booking> {
    const booking = await this.findScoped(tenant.id, id);
    const isAdmin = user.role === Role.club_admin || user.role === Role.super_admin;

    if (!isAdmin && booking.userId !== user.sub) {
      throw new ForbiddenException("You can only cancel your own bookings");
    }

    if (booking.status === BookingStatus.cancelled) {
      throw new BadRequestException("Booking is already cancelled");
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.cancelled },
      include: {
        resource: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return this.toDto(updated);
  }

  async complete(tenant: Tenant, id: string): Promise<Booking> {
    await this.findScoped(tenant.id, id);

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.completed },
      include: {
        resource: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return this.toDto(updated);
  }

  private async findScoped(tenantId: string, id: string) {
    const booking = await this.prisma.booking.findFirst({
      where: { id, resource: { tenantId } },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    return booking;
  }

  private toDto(booking: {
    id: string;
    userId: string;
    resourceId: string;
    startTime: Date;
    endTime: Date;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
    resource?: {
      id: string;
      tenantId: string;
      name: string;
      description: string | null;
      basePrice: number;
      isActive: boolean;
      sortOrder: number;
      createdAt: Date;
      updatedAt: Date;
    };
    user?: { id: string; name: string | null; email: string };
  }): Booking {
    return {
      id: booking.id,
      userId: booking.userId,
      resourceId: booking.resourceId,
      startTime: booking.startTime.toISOString(),
      endTime: booking.endTime.toISOString(),
      status: booking.status,
      createdAt: booking.createdAt.toISOString(),
      updatedAt: booking.updatedAt.toISOString(),
      ...(booking.resource
        ? {
            resource: {
              id: booking.resource.id,
              tenantId: booking.resource.tenantId,
              name: booking.resource.name,
              description: booking.resource.description,
              basePrice: booking.resource.basePrice,
              isActive: booking.resource.isActive,
              sortOrder: booking.resource.sortOrder,
              createdAt: booking.resource.createdAt.toISOString(),
              updatedAt: booking.resource.updatedAt.toISOString(),
            },
          }
        : {}),
      ...(booking.user ? { user: booking.user } : {}),
    };
  }
}

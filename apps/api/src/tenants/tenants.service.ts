import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Role, Tenant, Prisma } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import {
  AuthResponse,
  buildDefaultBrandingConfig,
  CreateTenantRequest,
  mergeBrandingConfig,
  OnboardTenantRequest,
  Tenant as TenantDto,
  UpdateBrandingRequest,
} from "@mts/types";
import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "../auth/auth.service";

@Injectable()
export class TenantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  async onboard(dto: OnboardTenantRequest): Promise<AuthResponse> {
    const existingTenant = await this.prisma.tenant.findUnique({
      where: { slug: dto.slug },
    });

    if (existingTenant) {
      throw new ConflictException(`Club slug "${dto.slug}" is already taken`);
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const membership = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          slug: dto.slug,
          name: dto.name,
          brandingConfig: buildDefaultBrandingConfig(
            dto.name,
            dto.brandingConfig,
          ) as Prisma.InputJsonValue,
        },
      });

      const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
        },
      });

      return tx.membership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          role: Role.club_admin,
        },
        include: { user: true, tenant: true },
      });
    });

    return this.authService.buildAuthResponse(membership);
  }

  async create(dto: CreateTenantRequest): Promise<TenantDto> {
    const existingTenant = await this.prisma.tenant.findUnique({
      where: { slug: dto.slug },
    });

    if (existingTenant) {
      throw new ConflictException(`Club slug "${dto.slug}" is already taken`);
    }

    const tenant = await this.prisma.tenant.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        brandingConfig: buildDefaultBrandingConfig(
          dto.name,
          dto.brandingConfig,
        ) as Prisma.InputJsonValue,
      },
    });

    return this.toTenantDto(tenant);
  }

  async findBySlug(slug: string): Promise<TenantDto> {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });

    if (!tenant) {
      throw new NotFoundException(`Tenant "${slug}" not found`);
    }

    return this.toTenantDto(tenant);
  }

  async updateBranding(tenantId: string, patch: UpdateBrandingRequest): Promise<TenantDto> {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });

    if (!tenant) {
      throw new NotFoundException("Tenant not found");
    }

    const brandingConfig = mergeBrandingConfig(
      tenant.brandingConfig as Record<string, unknown>,
      patch,
    );

    const updated = await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { brandingConfig: brandingConfig as Prisma.InputJsonValue },
    });

    return this.toTenantDto(updated);
  }

  private toTenantDto(tenant: Tenant): TenantDto {
    return {
      id: tenant.id,
      slug: tenant.slug,
      name: tenant.name,
      brandingConfig: tenant.brandingConfig as TenantDto["brandingConfig"],
      requireBookingApproval: tenant.requireBookingApproval,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    };
  }
}

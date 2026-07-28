import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { Role, Tenant } from "@prisma/client";
import {
  AuthResponse,
  CreateTenantRequestSchema,
  OnboardTenantRequestSchema,
  Tenant as TenantDto,
  UpdateBrandingRequestSchema,
} from "@mts/types";
import { CurrentTenant } from "../common/decorators/current-tenant.decorator";
import { Public, SkipTenant } from "../common/decorators/public.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { TenantsService } from "./tenants.service";

@Controller("tenants")
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Public()
  @SkipTenant()
  @Post("onboard")
  onboard(
    @Body(new ZodValidationPipe(OnboardTenantRequestSchema))
    body: ReturnType<typeof OnboardTenantRequestSchema.parse>,
  ): Promise<AuthResponse> {
    return this.tenantsService.onboard(body);
  }

  @SkipTenant()
  @Roles(Role.super_admin)
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateTenantRequestSchema))
    body: ReturnType<typeof CreateTenantRequestSchema.parse>,
  ): Promise<TenantDto> {
    return this.tenantsService.create(body);
  }

  @Roles(Role.club_admin, Role.super_admin)
  @Patch("branding")
  updateBranding(
    @CurrentTenant() tenant: Tenant,
    @Body(new ZodValidationPipe(UpdateBrandingRequestSchema))
    body: ReturnType<typeof UpdateBrandingRequestSchema.parse>,
  ): Promise<TenantDto> {
    return this.tenantsService.updateBranding(tenant.id, body);
  }

  @Public()
  @SkipTenant()
  @Get(":slug")
  findBySlug(@Param("slug") slug: string): Promise<TenantDto> {
    return this.tenantsService.findBySlug(slug);
  }
}

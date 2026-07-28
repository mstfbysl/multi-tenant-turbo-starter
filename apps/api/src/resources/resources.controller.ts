import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { Role, Tenant } from "@prisma/client";
import {
  CreateResourceRequestSchema,
  Resource,
  UpdateResourceRequestSchema,
} from "@mts/types";
import { CurrentTenant } from "../common/decorators/current-tenant.decorator";
import { Public } from "../common/decorators/public.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { ResourcesService } from "./resources.service";

@Controller("resources")
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Public()
  @Get()
  list(@CurrentTenant() tenant: Tenant): Promise<Resource[]> {
    return this.resourcesService.list(tenant.id);
  }

  @Public()
  @Get(":id")
  get(@CurrentTenant() tenant: Tenant, @Param("id") id: string): Promise<Resource> {
    return this.resourcesService.get(tenant.id, id);
  }

  @Roles(Role.club_admin, Role.super_admin)
  @Post()
  create(
    @CurrentTenant() tenant: Tenant,
    @Body(new ZodValidationPipe(CreateResourceRequestSchema))
    body: ReturnType<typeof CreateResourceRequestSchema.parse>,
  ): Promise<Resource> {
    return this.resourcesService.create(tenant.id, body);
  }

  @Roles(Role.club_admin, Role.super_admin)
  @Patch(":id")
  update(
    @CurrentTenant() tenant: Tenant,
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateResourceRequestSchema))
    body: ReturnType<typeof UpdateResourceRequestSchema.parse>,
  ): Promise<Resource> {
    return this.resourcesService.update(tenant.id, id, body);
  }
}

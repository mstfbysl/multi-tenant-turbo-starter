import { Module } from "@nestjs/common";
import { TenantMiddleware } from "./tenant.middleware";
import { TenantService } from "./tenant.service";

@Module({
  providers: [TenantService, TenantMiddleware],
  exports: [TenantService, TenantMiddleware],
})
export class TenantModule {}

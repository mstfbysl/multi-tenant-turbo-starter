import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { AuthController } from "./auth/auth.controller";
import { AuthModule } from "./auth/auth.module";
import { BookingsController } from "./bookings/bookings.controller";
import { BookingsModule } from "./bookings/bookings.module";
import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ResourcesController } from "./resources/resources.controller";
import { ResourcesModule } from "./resources/resources.module";
import { TenantModule } from "./tenant/tenant.module";
import { TenantMiddleware } from "./tenant/tenant.middleware";
import { TenantsModule } from "./tenants/tenants.module";

@Module({
  imports: [
    PrismaModule,
    TenantModule,
    AuthModule,
    TenantsModule,
    ResourcesModule,
    BookingsModule,
    HealthModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .forRoutes(
        AuthController,
        ResourcesController,
        BookingsController,
        { path: "tenants/branding", method: RequestMethod.ALL },
      );
  }
}

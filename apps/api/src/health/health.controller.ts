import { Controller, Get } from "@nestjs/common";
import { HealthResponse, HealthResponseSchema } from "@mts/types";
import { Public } from "../common/decorators/public.decorator";

@Controller("health")
export class HealthController {
  @Public()
  @Get()
  getHealth(): HealthResponse {
    return HealthResponseSchema.parse({
      status: "ok",
      service: "mts-api",
      timestamp: new Date().toISOString(),
    });
  }
}

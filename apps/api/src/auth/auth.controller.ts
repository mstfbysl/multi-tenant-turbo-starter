import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  AuthResponse,
  JwtPayload,
  LoginRequestSchema,
  MeResponse,
  RegisterRequestSchema,
} from "@mts/types";
import { Tenant } from "@prisma/client";
import { CurrentTenant } from "../common/decorators/current-tenant.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Admin dashboard password login (club_admin / super_admin only). */
  @Public()
  @Post("admin/login")
  adminLogin(
    @CurrentTenant() tenant: Tenant,
    @Body(new ZodValidationPipe(LoginRequestSchema))
    body: ReturnType<typeof LoginRequestSchema.parse>,
  ): Promise<AuthResponse> {
    return this.authService.login(tenant, body, { adminOnly: true });
  }

  /** Member password login. */
  @Public()
  @Post("login")
  login(
    @CurrentTenant() tenant: Tenant,
    @Body(new ZodValidationPipe(LoginRequestSchema))
    body: ReturnType<typeof LoginRequestSchema.parse>,
  ): Promise<AuthResponse> {
    return this.authService.login(tenant, body);
  }

  /** Member self-registration into the current tenant. */
  @Public()
  @Post("register")
  register(
    @CurrentTenant() tenant: Tenant,
    @Body(new ZodValidationPipe(RegisterRequestSchema))
    body: ReturnType<typeof RegisterRequestSchema.parse>,
  ): Promise<AuthResponse> {
    return this.authService.register(tenant, body);
  }

  @Get("me")
  getMe(
    @CurrentUser() user: JwtPayload,
    @CurrentTenant() tenant: Tenant,
  ): Promise<MeResponse> {
    return this.authService.getMe(user, tenant);
  }
}

import { ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";
import type { Observable } from "rxjs";
import { IS_PUBLIC_KEY } from "../common/decorators/public.decorator";
import { AuthenticatedRequest } from "../common/types/authenticated-request";
import { AuthService } from "./auth.service";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(
    private reflector: Reflector,
    private authService: AuthService,
  ) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context);
  }

  private isPublic(context: ExecutionContext): boolean {
    return this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
  }

  handleRequest<TUser>(
    err: Error | null,
    user: TUser | false,
    _info: unknown,
    context: ExecutionContext,
  ): TUser {
    if (err || !user) {
      if (this.isPublic(context)) {
        return null as TUser;
      }
      throw err ?? new UnauthorizedException("Authentication required");
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.tenant) {
      try {
        this.authService.assertTenantAccess(
          user as unknown as AuthenticatedRequest["user"],
          request.tenant,
        );
      } catch (error) {
        if (this.isPublic(context)) {
          return null as TUser;
        }
        throw error;
      }
    }

    return user;
  }
}

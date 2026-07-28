import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { JwtPayload } from "@mts/types";
import { AuthenticatedRequest } from "../types/authenticated-request";

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.user;
  },
);

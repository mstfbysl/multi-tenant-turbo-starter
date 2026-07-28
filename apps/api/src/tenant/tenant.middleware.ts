import {
  Injectable,
  NestMiddleware,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { Response, NextFunction } from "express";
import { TenantService } from "./tenant.service";
import { TENANT_HEADER, TenantRequest } from "../common/types/authenticated-request";

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenantService: TenantService) {}

  async use(req: TenantRequest, _res: Response, next: NextFunction) {
    const headerSlug = req.headers[TENANT_HEADER] as string | undefined;
    const hostSlug = this.tenantService.extractSlugFromHost(req.headers.host ?? "");
    const slug = headerSlug?.trim().toLowerCase() || hostSlug;

    if (!slug) {
      throw new BadRequestException(
        `Tenant required. Provide ${TENANT_HEADER} header or use a tenant subdomain.`,
      );
    }

    const tenant = await this.tenantService.findBySlug(slug);

    if (!tenant) {
      throw new NotFoundException(`Tenant "${slug}" not found`);
    }

    req.tenant = tenant;
    next();
  }
}

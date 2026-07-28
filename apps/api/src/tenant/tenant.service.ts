import { Injectable } from "@nestjs/common";
import { Tenant } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class TenantService {
  constructor(private readonly prisma: PrismaService) {}

  findBySlug(slug: string): Promise<Tenant | null> {
    return this.prisma.tenant.findUnique({ where: { slug } });
  }

  extractSlugFromHost(host: string): string | null {
    const hostname = host.split(":")[0]?.toLowerCase();

    if (!hostname || hostname === "localhost" || hostname === "127.0.0.1") {
      return null;
    }

    const parts = hostname.split(".");

    if (parts.length < 3) {
      return null;
    }

    const subdomain = parts[0];

    if (!subdomain || subdomain === "www" || subdomain === "api") {
      return null;
    }

    return subdomain;
  }
}

import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Role, Tenant, User } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import {
  AuthResponse,
  AuthUser,
  JwtPayload,
  LoginRequest,
  MeResponse,
  RegisterRequest,
} from "@mts/types";
import { PrismaService } from "../prisma/prisma.service";

type MembershipWithUser = {
  id: string;
  role: Role;
  user: User;
  tenant: Tenant;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    tenant: Tenant,
    dto: LoginRequest,
    options: { adminOnly?: boolean } = {},
  ): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const membership = await this.prisma.membership.findUnique({
      where: {
        userId_tenantId: {
          userId: user.id,
          tenantId: tenant.id,
        },
      },
      include: { user: true, tenant: true },
    });

    if (!membership) {
      throw new UnauthorizedException("You are not a member of this club");
    }

    if (options.adminOnly && membership.role === Role.member) {
      throw new ForbiddenException(
        "This account does not have access to the admin dashboard",
      );
    }

    return this.buildAuthResponse(membership);
  }

  async register(tenant: Tenant, dto: RegisterRequest): Promise<AuthResponse> {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });

    if (existing) {
      throw new ConflictException("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const membership = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          email,
          passwordHash,
        },
      });

      return tx.membership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          role: Role.member,
        },
        include: { user: true, tenant: true },
      });
    });

    return this.buildAuthResponse(membership);
  }

  async getMe(user: JwtPayload, tenant: Tenant): Promise<MeResponse> {
    this.assertTenantAccess(user, tenant);

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { id: true, name: true, email: true },
    });

    if (!dbUser) {
      throw new UnauthorizedException("User not found");
    }

    return {
      user: this.toAuthUser(dbUser, user.role, user.tenantId),
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        brandingConfig: tenant.brandingConfig as MeResponse["tenant"]["brandingConfig"],
      },
    };
  }

  assertTenantAccess(user: JwtPayload, tenant: Tenant): void {
    if (user.role === Role.super_admin) {
      return;
    }

    if (user.tenantId !== tenant.id) {
      throw new UnauthorizedException("Token is not valid for this tenant");
    }
  }

  buildAuthResponse(membership: MembershipWithUser): AuthResponse {
    const payload: JwtPayload = {
      sub: membership.user.id,
      email: membership.user.email,
      tenantId: membership.tenant.id,
      tenantSlug: membership.tenant.slug,
      role: membership.role,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: this.toAuthUser(membership.user, membership.role, membership.tenant.id),
      tenant: {
        id: membership.tenant.id,
        slug: membership.tenant.slug,
        name: membership.tenant.name,
        brandingConfig: membership.tenant
          .brandingConfig as AuthResponse["tenant"]["brandingConfig"],
      },
    };
  }

  private toAuthUser(
    user: Pick<User, "id" | "name" | "email">,
    role: Role,
    tenantId: string,
  ): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
      tenantId,
    };
  }
}

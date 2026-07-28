import { Injectable, NotFoundException } from "@nestjs/common";
import { Resource as PrismaResource } from "@prisma/client";
import {
  CreateResourceRequest,
  Resource,
  UpdateResourceRequest,
} from "@mts/types";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ResourcesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(tenantId: string): Promise<Resource[]> {
    const resources = await this.prisma.resource.findMany({
      where: { tenantId, isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return resources.map((r) => this.toDto(r));
  }

  async get(tenantId: string, id: string): Promise<Resource> {
    const resource = await this.prisma.resource.findFirst({
      where: { id, tenantId },
    });

    if (!resource) {
      throw new NotFoundException("Resource not found");
    }

    return this.toDto(resource);
  }

  async create(tenantId: string, dto: CreateResourceRequest): Promise<Resource> {
    const resource = await this.prisma.resource.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description ?? null,
        basePrice: dto.basePrice,
      },
    });

    return this.toDto(resource);
  }

  async update(
    tenantId: string,
    id: string,
    dto: UpdateResourceRequest,
  ): Promise<Resource> {
    await this.get(tenantId, id);

    const resource = await this.prisma.resource.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.basePrice !== undefined ? { basePrice: dto.basePrice } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });

    return this.toDto(resource);
  }

  private toDto(resource: PrismaResource): Resource {
    return {
      id: resource.id,
      tenantId: resource.tenantId,
      name: resource.name,
      description: resource.description,
      basePrice: resource.basePrice,
      isActive: resource.isActive,
      sortOrder: resource.sortOrder,
      createdAt: resource.createdAt.toISOString(),
      updatedAt: resource.updatedAt.toISOString(),
    };
  }
}

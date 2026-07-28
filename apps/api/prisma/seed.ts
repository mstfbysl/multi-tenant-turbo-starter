import { PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { buildDefaultBrandingConfig } from "@mts/types";

const prisma = new PrismaClient();

async function upsertUser(email: string, password: string, name: string) {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, passwordHash, name },
  });
}

async function upsertMembership(userId: string, tenantId: string, role: Role) {
  return prisma.membership.upsert({
    where: { userId_tenantId: { userId, tenantId } },
    update: { role },
    create: { userId, tenantId, role },
  });
}

async function main() {
  const superEmail = (process.env.SUPER_ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const superPassword = process.env.SUPER_ADMIN_PASSWORD ?? "superadmin123";
  const clubEmail = (process.env.DEMO_ADMIN_EMAIL ?? "club@example.com").toLowerCase();
  const clubPassword = process.env.DEMO_ADMIN_PASSWORD ?? "clubadmin123";
  const memberEmail = (process.env.DEMO_MEMBER_EMAIL ?? "member@example.com").toLowerCase();
  const memberPassword = process.env.DEMO_MEMBER_PASSWORD ?? "member1234";

  const platform =
    (await prisma.tenant.findUnique({ where: { slug: "platform" } })) ??
    (await prisma.tenant.create({
      data: {
        slug: "platform",
        name: "Platform",
        brandingConfig: buildDefaultBrandingConfig("Platform"),
      },
    }));

  const demo =
    (await prisma.tenant.findUnique({ where: { slug: "demo" } })) ??
    (await prisma.tenant.create({
      data: {
        slug: "demo",
        name: "Demo Club",
        brandingConfig: buildDefaultBrandingConfig("Demo Club"),
      },
    }));

  const superAdmin = await upsertUser(superEmail, superPassword, "Super Admin");
  const clubAdmin = await upsertUser(clubEmail, clubPassword, "Club Admin");
  const member = await upsertUser(memberEmail, memberPassword, "Demo Member");

  await upsertMembership(superAdmin.id, platform.id, Role.super_admin);
  await upsertMembership(clubAdmin.id, demo.id, Role.club_admin);
  await upsertMembership(member.id, demo.id, Role.member);

  const resourceCount = await prisma.resource.count({ where: { tenantId: demo.id } });
  if (resourceCount === 0) {
    await prisma.resource.createMany({
      data: [
        {
          tenantId: demo.id,
          name: "Court 1",
          description: "Indoor court — sample bookable resource",
          basePrice: 2500,
          sortOrder: 0,
        },
        {
          tenantId: demo.id,
          name: "Court 2",
          description: "Outdoor court — sample bookable resource",
          basePrice: 2000,
          sortOrder: 1,
        },
        {
          tenantId: demo.id,
          name: "Meeting Room",
          description: "Shows that resources are domain-agnostic",
          basePrice: 1500,
          sortOrder: 2,
        },
      ],
    });
  }

  console.log("Seed complete:");
  console.log(`  Super admin → ${superEmail} / ${superPassword} (tenant: platform)`);
  console.log(`  Club admin  → ${clubEmail} / ${clubPassword} (tenant: demo)`);
  console.log(`  Member      → ${memberEmail} / ${memberPassword} (tenant: demo)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

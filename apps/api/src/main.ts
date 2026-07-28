import { NestFactory } from "@nestjs/core";
import { networkInterfaces } from "node:os";
import { AppModule } from "./app.module";
import { TENANT_HEADER } from "./common/types/authenticated-request";

function getLanAddresses(): string[] {
  const addresses = new Set<string>();

  for (const interfaces of Object.values(networkInterfaces())) {
    for (const details of interfaces ?? []) {
      if (details.family === "IPv4" && !details.internal) {
        addresses.add(details.address);
      }
    }
  }

  return [...addresses];
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const corsOrigins = process.env.CORS_ORIGINS?.split(",").map((origin) => origin.trim()) ?? [
    "http://localhost:3000",
    "http://localhost:8081",
  ];
  const isDev = process.env.NODE_ENV !== "production";

  app.enableCors({
    origin: isDev ? true : corsOrigins,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", TENANT_HEADER],
  });

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port, "0.0.0.0");

  console.log(`API running on http://localhost:${port}`);
  for (const address of getLanAddresses()) {
    console.log(`API reachable on http://${address}:${port}`);
  }
}

void bootstrap();

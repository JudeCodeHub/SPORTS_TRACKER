import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import express from "express";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const config = app.get(ConfigService);

  // Better Auth needs the raw, unparsed request body for /api/auth/*, so the
  // global body parser is disabled above and re-enabled for every other route.
  const jsonParser = express.json();
  app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.originalUrl.startsWith("/api/auth")) {
      return next();
    }
    return jsonParser(req, res, next);
  });

  app.setGlobalPrefix("api");
  app.enableCors({
    origin: config.get<string>("WEB_ORIGIN"),
    credentials: true,
  });

  const port = config.get<number>("PORT") ?? 4000;
  await app.listen(port);
}

bootstrap();

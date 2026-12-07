import { Controller, Get } from "@nestjs/common";
import { healthResponseSchema, type HealthResponse } from "@sports-tracker/shared";
import { HealthService } from "./app.service";

@Controller()
export class AppController {
  constructor(private readonly healthService: HealthService) {}

  @Get("health")
  getHealth(): HealthResponse {
    return healthResponseSchema.parse({ status: this.healthService.getStatus() });
  }
}

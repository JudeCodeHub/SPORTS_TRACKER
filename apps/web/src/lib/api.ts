import { healthResponseSchema, type HealthResponse } from "@sports-tracker/shared";

export async function getHealth(): Promise<HealthResponse> {
  const res = await fetch("/api/health");
  if (!res.ok) {
    throw new Error(`Health check failed with status ${res.status}`);
  }
  return healthResponseSchema.parse(await res.json());
}

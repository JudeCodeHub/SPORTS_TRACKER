import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import { AUTH } from "./auth.tokens";
import type { Auth } from "./auth";

export interface AuthenticatedRequest extends Request {
  user: NonNullable<Awaited<ReturnType<Auth["api"]["getSession"]>>>["user"];
  session: NonNullable<Awaited<ReturnType<Auth["api"]["getSession"]>>>["session"];
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(@Inject(AUTH) private readonly auth: Auth) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const { fromNodeHeaders } = await import("better-auth/node");

    const result = await this.auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!result) {
      throw new UnauthorizedException();
    }

    (req as AuthenticatedRequest).user = result.user;
    (req as AuthenticatedRequest).session = result.session;
    return true;
  }
}

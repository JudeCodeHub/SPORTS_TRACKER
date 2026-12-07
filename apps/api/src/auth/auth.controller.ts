import { All, Controller, Inject, OnModuleInit, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { AUTH } from "./auth.tokens";
import type { Auth } from "./auth";

@Controller("auth")
export class AuthController implements OnModuleInit {
  private handler!: (req: Request, res: Response) => Promise<void>;

  constructor(@Inject(AUTH) private readonly auth: Auth) {}

  async onModuleInit() {
    const { toNodeHandler } = await import("better-auth/node");
    this.handler = toNodeHandler(this.auth);
  }

  @All("*splat")
  async handleAuth(@Req() req: Request, @Res() res: Response) {
    await this.handler(req, res);
  }
}

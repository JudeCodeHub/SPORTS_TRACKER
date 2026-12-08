import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Resend } from "resend";
import type { Env } from "../config/env.validation";
import { signInCodeEmail } from "./templates/sign-in-code-email";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly emailFrom: string;
  private readonly isProduction: boolean;

  constructor(private readonly config: ConfigService<Env, true>) {
    const apiKey = this.config.get("RESEND_API_KEY", { infer: true });
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.emailFrom = this.config.get("EMAIL_FROM", { infer: true }) ?? "onboarding@resend.dev";
    this.isProduction = this.config.get("NODE_ENV", { infer: true }) === "production";
  }

  async sendSignInCode(email: string, code: string): Promise<void> {
    if (!this.resend) {
      if (this.isProduction) {
        throw new Error("RESEND_API_KEY is not configured");
      }
      this.logger.log(`[dev] sign-in code for ${email}: ${code}`);
      return;
    }

    const { error } = await this.resend.emails.send({
      from: this.emailFrom,
      to: email,
      subject: `Your sign-in code: ${code}`,
      react: signInCodeEmail({ code }),
    });

    if (error) {
      this.logger.error(`Failed to send sign-in code email: ${error.message}`);
      if (!this.isProduction) {
        // better-auth swallows this error (runInBackgroundOrAwait), so the client never
        // learns delivery failed. Surface the code here so dev/testing isn't blocked by it
        // (e.g. Resend's test mode only delivers to the account owner's own address).
        this.logger.log(`[dev] sign-in code for ${email}: ${code}`);
        return;
      }
      throw new Error("We couldn't send the email. Try again.");
    }
  }
}

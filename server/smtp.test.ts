import { describe, expect, it } from "vitest";
import nodemailer from "nodemailer";

describe("cPanel SMTP credentials", () => {
  it.skipIf(process.env.RUN_SMTP_LIVE_TEST !== "true")("authenticates with the configured mailbox", async () => {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const user = process.env.SMTP_USER;
    const password = process.env.SMTP_PASSWORD;
    const secure = process.env.SMTP_SECURE === "true";

    expect(host).toBeTruthy();
    expect(port).toBeGreaterThan(0);
    expect(user).toBeTruthy();
    expect(password).toBeTruthy();

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass: password },
      requireTLS: !secure,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await expect(transporter.verify()).resolves.toBe(true);
    transporter.close();
  }, 30_000);
});

declare module "nodemailer" {
  type Transporter = {
    sendMail(options: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
    close(): void;
  };

  const nodemailer: {
    createTransport(options: {
      host: string;
      port: number;
      secure: boolean;
      auth: { user: string; pass: string };
      requireTLS: boolean;
      connectionTimeout: number;
      greetingTimeout: number;
      socketTimeout: number;
    }): Transporter;
  };

  export default nodemailer;
}

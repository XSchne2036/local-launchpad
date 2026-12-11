import { createServerFn } from "@tanstack/react-start";
import { mailSchema } from "./smtp";

export const sendEmail = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => mailSchema.parse(d))
  .handler(async ({ data }) => {
    const { sendSmtpMail } = await import("./smtp.server");
    return sendSmtpMail(data);
  });

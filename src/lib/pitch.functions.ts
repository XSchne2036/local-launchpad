import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({ prompt: z.string().min(1).max(8000) });

export const generatePitch = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data }) => {
    const { createPitch } = await import("./pitch.server");
    return createPitch(data.prompt);
  });

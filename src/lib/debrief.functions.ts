import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({
  audio: z.string().min(1).max(5_600_000).regex(/^[A-Za-z0-9+/]+=*$/),
  mime: z.string().min(1).max(100),
  leadName: z.string().min(1).max(200),
  nowLocal: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
  locale: z.enum(["en", "de"]),
  previous: z.string().max(4000).optional(),
});

export const analyzeDebrief = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data }) => {
    const { createDebrief } = await import("./debrief.server");
    const { previous, ...rest } = data;
    return createDebrief(previous ? { ...rest, previous } : rest);
  });

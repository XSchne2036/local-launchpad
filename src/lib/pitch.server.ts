import { streamResponse, GatewayError, PaymentRequiredError, RateLimitError } from "@lovable.dev/ai-gateway";
import { parsePitch, type AiPitch } from "./pitch";

const schema = {
  type: "object", additionalProperties: false, required: ["opener", "objections"],
  properties: {
    opener: { type: "string" },
    objections: { type: "array", items: { type: "object", additionalProperties: false, required: ["q", "a"], properties: { q: { type: "string" }, a: { type: "string" } } } },
  },
} as const;

export async function createPitch(prompt: string): Promise<{ ok: true; pitch: AiPitch } | { ok: false; error: string }> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      input: [{ role: "user", content: prompt }],
      text: { format: { type: "json_schema", name: "pitch", schema, strict: true } },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    const pitch = parsePitch(text, new Date());
    return pitch ? { ok: true, pitch } : { ok: false, error: "KI-Antwort unvollständig. Bitte erneut versuchen." };
  } catch (e) {
    console.error("pitch failed", e);
    if (e instanceof PaymentRequiredError) return { ok: false, error: "KI-Guthaben aufgebraucht. Standard-Leitfaden verwenden." };
    if (e instanceof RateLimitError) return { ok: false, error: "KI gerade ausgelastet. Bitte gleich erneut versuchen." };
    if (e instanceof GatewayError) return { ok: false, error: "KI derzeit nicht erreichbar. Standard-Leitfaden verwenden." };
    return { ok: false, error: "KI-Pitch fehlgeschlagen." };
  }
}

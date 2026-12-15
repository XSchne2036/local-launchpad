import { streamResponse, transcribeAudio, GatewayError, PaymentRequiredError, RateLimitError } from "@lovable.dev/ai-gateway";
import { debriefPrompt, parseDebrief, MIN_AUDIO_BYTES, type Debrief } from "./debrief";

const schema = {
  type: "object", additionalProperties: false, required: ["status", "note", "customerResponse", "callbackAt", "question"],
  properties: {
    status: { type: "string", enum: ["no_answer", "callback", "interested", "demo_sent", "rejected", "won"] },
    note: { type: "string" }, customerResponse: { type: "string" }, callbackAt: { type: "string" }, question: { type: "string" },
  },
} as const;

export type DebriefInput = { audio: string; mime: string; leadName: string; nowLocal: string; locale: "en" | "de"; previous?: string };
export type DebriefResult = { ok: true; debrief: Debrief } | { ok: false; error: string };

function extension(mime: string) {
  return mime.includes("mp4") || mime.includes("aac") ? "mp4" : mime.includes("ogg") ? "ogg" : mime.includes("wav") ? "wav" : mime.includes("mpeg") ? "mp3" : "webm";
}

export async function createDebrief(input: DebriefInput): Promise<DebriefResult> {
  try {
    const bytes = Uint8Array.from(atob(input.audio), (c) => c.charCodeAt(0));
    if (bytes.length < MIN_AUDIO_BYTES) return { ok: false, error: "Aufnahme zu kurz. Bitte noch einmal sprechen." };
    const type = input.mime.split(";")[0] || "audio/webm";
    const spoken = await transcribeAudio({ model: "openai/gpt-transcribe", file: new File([bytes], `debrief.${extension(type)}`, { type }) });
    const heard = (typeof spoken === "string" ? spoken : spoken.text).trim();
    if (!heard) return { ok: false, error: "Nichts verstanden. Bitte näher am Mikrofon noch einmal sprechen." };
    const transcript = [input.previous?.trim(), heard].filter(Boolean).join("\n");
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      input: [{ role: "user", content: debriefPrompt({ transcript, leadName: input.leadName, nowLocal: input.nowLocal, locale: input.locale }) }],
      text: { format: { type: "json_schema", name: "debrief", schema, strict: true } },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    const debrief = parseDebrief(text, transcript, input.nowLocal);
    return debrief ? { ok: true, debrief } : { ok: false, error: "KI-Antwort unvollständig. Bitte erneut versuchen." };
  } catch (e) {
    console.error("debrief failed", e);
    if (e instanceof PaymentRequiredError) return { ok: false, error: "KI-Guthaben aufgebraucht. Bitte Notiz tippen." };
    if (e instanceof RateLimitError) return { ok: false, error: "KI gerade ausgelastet. Bitte gleich erneut versuchen." };
    if (e instanceof GatewayError) return { ok: false, error: "KI derzeit nicht erreichbar. Bitte Notiz tippen." };
    return { ok: false, error: "Auswertung fehlgeschlagen. Bitte Notiz tippen." };
  }
}

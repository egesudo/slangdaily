import { StructuredReplySchema, type PracticeRequest, type StructuredReply } from "./types";

export type SendResult =
  | { kind: "text"; text: string; remaining?: number }
  | { kind: "structured"; value: StructuredReply; remaining?: number }
  | { kind: "error"; status: number; messageTr: string };

const OFFLINE_MESSAGE = "Bağlantı yok. İnternetini kontrol edip tekrar dene.";
const GENERIC_MESSAGE = "Bir sorun oluştu, tekrar dener misin?";

export async function sendPractice(
  req: PracticeRequest,
  inviteCode: string,
  onText: (full: string) => void,
): Promise<SendResult> {
  try {
    const res = await fetch("/api/practice", {
      method: "POST",
      headers: { "content-type": "application/json", "x-invite-code": inviteCode },
      body: JSON.stringify(req),
    });
    const type = res.headers.get("content-type") ?? "";
    const header = res.headers.get("x-remaining");
    const remaining = header !== null && header !== "" && Number.isFinite(Number(header)) ? Number(header) : undefined;

    if (!res.ok) {
      let messageTr = GENERIC_MESSAGE;
      try {
        const body = (await res.json()) as { errorTr?: unknown };
        if (typeof body.errorTr === "string") messageTr = body.errorTr;
      } catch {
        // keep generic message
      }
      return { kind: "error", status: res.status, messageTr };
    }

    if (type.includes("application/json")) {
      const parsed = StructuredReplySchema.safeParse(await res.json());
      if (!parsed.success) {
        return { kind: "error", status: 502, messageTr: "Yanıt okunamadı, tekrar dener misin?" };
      }
      return { kind: "structured", value: parsed.data, remaining };
    }

    const reader = res.body?.getReader();
    if (!reader) {
      const text = await res.text();
      onText(text);
      return { kind: "text", text, remaining };
    }
    const decoder = new TextDecoder();
    let full = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      full += decoder.decode(value, { stream: true });
      onText(full);
    }
    full += decoder.decode();
    return { kind: "text", text: full, remaining };
  } catch {
    return { kind: "error", status: 0, messageTr: OFFLINE_MESSAGE };
  }
}

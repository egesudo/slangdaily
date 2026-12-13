import Anthropic from "@anthropic-ai/sdk";
import type { AccessPolicy } from "./access";
import type { PracticeModel } from "./claude";
import { consumeQuota, type CounterStore } from "./limits";
import { buildMessages } from "./prompt";
import { MAX_BODY_BYTES } from "./types";
import { validatePracticeRequest } from "./validate";

export interface HandlerDeps {
  model: PracticeModel;
  access: AccessPolicy;
  counters: CounterStore;
  limits: { perKey: number; global: number };
  now: () => Date;
}

const REFUSAL_STREAM_NOTE = "\n\n(Bu konuda yardımcı olamıyorum, başka bir şey deneyelim.)";
const REFUSAL_REPLY = "Bu konuda yardımcı olamıyorum, başka bir cümle deneyelim.";

function jsonError(status: number, errorTr: string): Response {
  return Response.json({ errorTr }, { status });
}

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

const MAX_BAD_ATTEMPTS = 20;
const BAD_TTL_SECONDS = 172800;

export async function handlePractice(req: Request, deps: HandlerDeps): Promise<Response> {
  const dateKey = deps.now().toISOString().slice(0, 10);
  const badKey = `q:${dateKey}:bad:${clientIp(req)}`;
  if ((await deps.counters.get(badKey)) >= MAX_BAD_ATTEMPTS) {
    return jsonError(429, "Çok fazla hatalı deneme. Yarın tekrar dene.");
  }

  const who = await deps.access.identify(req);
  if (!who.ok) {
    if (who.status === 403) await deps.counters.incr(badKey, BAD_TTL_SECONDS);
    return jsonError(who.status, who.messageTr);
  }

  const tooBig = () => jsonError(413, "Mesaj çok uzun.");
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return tooBig();
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return tooBig();
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError(400, "Mesaj geçersiz.");
  }
  const parsed = validatePracticeRequest(body);
  if (!parsed.ok) return jsonError(400, "Mesaj geçersiz.");
  const request = parsed.value;

  const quota = await consumeQuota(deps.counters, who.key, dateKey, deps.limits);
  if (!quota.ok) {
    return jsonError(
      429,
      quota.reason === "key"
        ? "Bugünkü pratik hakkın doldu, yarın tekrar gel."
        : "Bugün uygulamanın pratik kotası doldu, yarın tekrar dene.",
    );
  }

  const messages = buildMessages(request);
  const remaining = String(quota.remaining);

  try {
    if (request.mode === "free") {
      const { textStream, done, abort } = deps.model.streamReply(messages);
      done.catch(() => {});
      const encoder = new TextEncoder();
      const iterator = textStream[Symbol.asyncIterator]();
      // Pull the first chunk before answering so an immediate API failure
      // becomes a proper 503 instead of a broken 200 stream.
      const first = await iterator.next();
      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            let step = first;
            while (!step.done) {
              controller.enqueue(encoder.encode(step.value));
              step = await iterator.next();
            }
            const { refused } = await done;
            if (refused) controller.enqueue(encoder.encode(REFUSAL_STREAM_NOTE));
            controller.close();
          } catch (err) {
            controller.error(err);
          }
        },
        cancel() {
          abort?.();
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8", "x-remaining": remaining },
      });
    }

    const { value, refused } = await deps.model.structuredReply(messages);
    if (refused) {
      return Response.json(
        { reply: REFUSAL_REPLY, feedback: null },
        { headers: { "x-remaining": remaining } },
      );
    }
    if (value === null) return jsonError(502, "Yanıt okunamadı, tekrar dener misin?");
    return Response.json(value, { headers: { "x-remaining": remaining } });
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      return jsonError(503, "Şu an bağlanamadım, birazdan tekrar dene.");
    }
    throw err;
  }
}

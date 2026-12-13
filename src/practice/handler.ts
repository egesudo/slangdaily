import Anthropic from "@anthropic-ai/sdk";
import type { AccessPolicy } from "./access";
import type { PracticeModel } from "./claude";
import { consumeQuota, type CounterStore } from "./limits";
import { buildMessages } from "./prompt";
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

export async function handlePractice(req: Request, deps: HandlerDeps): Promise<Response> {
  const who = await deps.access.identify(req);
  if (!who.ok) return jsonError(who.status, who.messageTr);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "Mesaj geçersiz.");
  }
  const parsed = validatePracticeRequest(body);
  if (!parsed.ok) return jsonError(400, "Mesaj geçersiz.");
  const request = parsed.value;

  const quota = await consumeQuota(
    deps.counters,
    who.key,
    deps.now().toISOString().slice(0, 10),
    deps.limits,
  );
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
      const { textStream, done } = deps.model.streamReply(messages);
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

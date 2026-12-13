import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { SYSTEM_PROMPT } from "./prompt";
import { StructuredReplySchema, type StructuredReply } from "./types";

export interface PracticeModel {
  streamReply(messages: Anthropic.MessageParam[]): {
    textStream: AsyncIterable<string>;
    done: Promise<{ refused: boolean }>;
    abort?: () => void;
  };
  structuredReply(
    messages: Anthropic.MessageParam[],
  ): Promise<{ value: StructuredReply | null; refused: boolean }>;
}

const MODEL = "claude-haiku-5-5";

export function createClaudeModel(client: Anthropic): PracticeModel {
  const base = {
    model: MODEL,
    max_tokens: 1024,
    thinking: { type: "disabled" as const },
    cache_control: { type: "ephemeral" as const },
    // Cache breakpoint on the system block too, so it is shared across conversations.
    system: [
      { type: "text" as const, text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" as const } },
    ],
  };

  return {
    streamReply(messages) {
      const stream = client.messages.stream({
        ...base,
        output_config: { effort: "low" },
        messages,
      });
      async function* texts() {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            yield event.delta.text;
          }
        }
      }
      const done = stream.finalMessage().then((m) => ({ refused: m.stop_reason === "refusal" }));
      done.catch(() => {}); // surfaced through textStream; avoid unhandled rejection
      return { textStream: texts(), done, abort: () => stream.abort() };
    },

    // create + manual parse: messages.parse throws on truncated/invalid JSON.
    async structuredReply(messages) {
      const res = await client.messages.create({
        ...base,
        output_config: { effort: "low", format: zodOutputFormat(StructuredReplySchema) },
        messages,
      });
      if (res.stop_reason === "refusal") return { value: null, refused: true };
      if (res.stop_reason === "max_tokens") return { value: null, refused: false };
      const block = res.content.find((b) => b.type === "text");
      if (!block || block.type !== "text") return { value: null, refused: false };
      try {
        const parsed = StructuredReplySchema.safeParse(JSON.parse(block.text));
        return { value: parsed.success ? parsed.data : null, refused: false };
      } catch {
        return { value: null, refused: false };
      }
    },
  };
}

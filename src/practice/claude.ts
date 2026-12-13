import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { SYSTEM_PROMPT } from "./prompt";
import { StructuredReplySchema, type StructuredReply } from "./types";

export interface PracticeModel {
  streamReply(messages: Anthropic.MessageParam[]): {
    textStream: AsyncIterable<string>;
    done: Promise<{ refused: boolean }>;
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
    system: SYSTEM_PROMPT,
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
      return {
        textStream: texts(),
        done: stream.finalMessage().then((m) => ({ refused: m.stop_reason === "refusal" })),
      };
    },

    async structuredReply(messages) {
      const res = await client.messages.parse({
        ...base,
        output_config: { effort: "low", format: zodOutputFormat(StructuredReplySchema) },
        messages,
      });
      return { value: res.parsed_output ?? null, refused: res.stop_reason === "refusal" };
    },
  };
}

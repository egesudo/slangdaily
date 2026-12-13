import Anthropic from "@anthropic-ai/sdk";
import { Redis } from "@upstash/redis";
import { createInviteAccessPolicy } from "@/practice/access";
import { createClaudeModel } from "@/practice/claude";
import { handlePractice, type HandlerDeps } from "@/practice/handler";
import { createMemoryCounterStore, createUpstashCounterStore } from "@/practice/limits";

export const runtime = "nodejs";

function intEnv(name: string, fallback: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

let deps: HandlerDeps | undefined;

function getDeps(): HandlerDeps {
  deps ??= {
    model: createClaudeModel(new Anthropic()), // reads ANTHROPIC_API_KEY
    access: createInviteAccessPolicy((process.env.INVITE_CODES ?? "").split(",")),
    counters:
      process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
        ? createUpstashCounterStore(Redis.fromEnv())
        : createMemoryCounterStore(),
    limits: {
      perKey: intEnv("CODE_DAILY_LIMIT", 50),
      global: intEnv("GLOBAL_DAILY_LIMIT", 1000),
    },
    now: () => new Date(),
  };
  return deps;
}

export const POST = (req: Request) => handlePractice(req, getDeps());

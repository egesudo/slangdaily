import Anthropic from "@anthropic-ai/sdk";
import { Redis } from "@upstash/redis";
import { createInviteAccessPolicy } from "@/practice/access";
import { createClaudeModel } from "@/practice/claude";
import { resolvePracticeConfig } from "@/practice/config";
import { handlePractice, type HandlerDeps } from "@/practice/handler";
import { createMemoryCounterStore, createUpstashCounterStore } from "@/practice/limits";

export const runtime = "nodejs";

function intEnv(name: string, fallback: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

let deps: HandlerDeps | undefined;

function getDeps(counters: "upstash" | "memory"): HandlerDeps {
  deps ??= {
    model: createClaudeModel(new Anthropic()), // reads ANTHROPIC_API_KEY
    access: createInviteAccessPolicy((process.env.INVITE_CODES ?? "").split(",")),
    counters: counters === "upstash" ? createUpstashCounterStore(Redis.fromEnv()) : createMemoryCounterStore(),
    limits: {
      perKey: intEnv("CODE_DAILY_LIMIT", 50),
      global: intEnv("GLOBAL_DAILY_LIMIT", 1000),
    },
    now: () => new Date(),
  };
  return deps;
}

export const POST = (req: Request) => {
  const config = resolvePracticeConfig(process.env);
  if (!config.ok) {
    return Response.json({ errorTr: "Pratik şu an kullanılamıyor." }, { status: 503 });
  }
  return handlePractice(req, getDeps(config.counters));
};

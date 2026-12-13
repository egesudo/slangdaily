import { createHash } from "node:crypto";

export type AccessResult =
  | { ok: true; key: string }
  | { ok: false; status: 401 | 403; messageTr: string };

export interface AccessPolicy {
  identify(req: Request): Promise<AccessResult>;
}

const norm = (s: string) => s.trim().toLowerCase();

export function createInviteAccessPolicy(codes: string[]): AccessPolicy {
  const valid = new Set(codes.map(norm).filter(Boolean));
  return {
    async identify(req) {
      const raw = req.headers.get("x-invite-code");
      const code = raw === null ? "" : norm(raw);
      if (!code) return { ok: false, status: 401, messageTr: "Davet kodu gerekli" };
      if (!valid.has(code)) return { ok: false, status: 403, messageTr: "Davet kodu geçersiz" };
      const hash = createHash("sha256").update(code).digest("hex").slice(0, 16);
      return { ok: true, key: `code:${hash}` };
    },
  };
}

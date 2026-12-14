"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { WifiOff } from "lucide-react";
import { useShowMascot } from "@/components/mascot/hooks";
import { ChatThread } from "@/components/practice/ChatThread";
import { ExpressionPicker } from "@/components/practice/ExpressionPicker";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { InviteCodeForm } from "@/components/practice/InviteCodeForm";
import { MessageInput } from "@/components/practice/MessageInput";
import { ModePicker } from "@/components/practice/ModePicker";
import { Button } from "@/components/ui/Button";
import { CategoryBadge } from "@/components/ui/CategoryChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllExpressions, getExpression } from "@/content";
import { localDateKey } from "@/lib/dates";
import { useToday, useTodayAssignment } from "@/lib/useToday";
import { deriveVocabLists } from "@/lib/vocab";
import { sendPractice } from "@/practice/client";
import { pickChallengeTarget } from "@/practice/targets";
import {
  MAX_USER_TURNS,
  type ChatMessage,
  type Feedback,
  type PracticeMode,
} from "@/practice/types";
import { useAssignments, useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

interface Chat {
  id: string;
  mode: PracticeMode;
  expressionId?: string;
  messages: ChatMessage[];
  feedback: (Feedback | null)[]; // aligned with messages
  createdAt: number;
}

const CHALLENGE_START = "Bana bir senaryo ver.";
const RETRY_AFTER_RESTORE = "Yanıt alınamadı, tekrar dene.";

function Practice() {
  const store = useUserStore();
  const router = useRouter();
  const params = useSearchParams();
  const today = useToday();
  const todayAssignment = useTodayAssignment();
  const statusMap = useStatusMap();
  const assignments = useAssignments();
  const showMascot = useShowMascot();

  const [loaded, setLoaded] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string>();
  const [chat, setChat] = useState<Chat | null>(null);
  const [picking, setPicking] = useState(false);
  const [pending, setPending] = useState(false);
  const [streaming, setStreaming] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [limitMsg, setLimitMsg] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [remaining, setRemaining] = useState<number | null>(null);
  const initialised = useRef(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // Load invite code + active session once, then apply ?mode=&id= preselection.
  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;
    void (async () => {
      const savedCode = await store.getSetting<string>("inviteCode");
      setCode(savedCode || null);
      let active = await store.getActiveSession();
      if (active && active.messages.length === 0) active = undefined;

      const wantMode = params.get("mode");
      const wantId = params.get("id") ?? undefined;
      const preselect =
        wantMode === "expression" && wantId && getExpression(wantId) ? wantId : undefined;

      if (active && preselect && !(active.mode === "expression" && active.expressionId === preselect)) {
        await store.endActiveSession();
        active = undefined;
      }
      if (active) {
        setChat({
          id: active.id,
          mode: active.mode,
          expressionId: active.expressionId,
          messages: active.messages,
          feedback: active.messages.map((_, i) => active.feedback[i] ?? null),
          createdAt: active.createdAt,
        });
        if (active.messages[active.messages.length - 1].role === "user") {
          setError(RETRY_AFTER_RESTORE);
        }
      } else if (preselect) {
        setChat(newChat("expression", preselect));
      }
      setLoaded(true);
    })();
  }, [store, params]);

  const allIds = getAllExpressions().map((e) => e.id);
  const todayIds = todayAssignment?.ids ?? [];
  const notLearnedIds =
    statusMap && assignments
      ? deriveVocabLists({
          contentIds: new Set(allIds),
          statusMap,
          assignments,
          today,
        }).notLearned
      : [];

  function newChat(mode: PracticeMode, expressionId?: string): Chat {
    return {
      id: crypto.randomUUID(),
      mode,
      expressionId,
      messages: [],
      feedback: [],
      createdAt: Date.now(),
    };
  }

  async function run(c: Chat) {
    if (!code) return;
    setPending(true);
    setError(null);
    setStreaming("");
    const res = await sendPractice(
      { mode: c.mode, expressionId: c.expressionId, messages: c.messages },
      code,
      setStreaming,
    );
    setPending(false);
    setStreaming("");

    if (res.kind === "error") {
      if (res.status === 401 || res.status === 403) {
        setCodeError(res.messageTr);
        setError(RETRY_AFTER_RESTORE);
      } else if (res.status === 429) {
        setLimitMsg(res.messageTr);
      } else {
        setError(res.messageTr);
      }
      return;
    }

    if (res.remaining !== undefined) setRemaining(res.remaining);
    const reply = res.kind === "text" ? res.text : res.value.reply;
    if (!reply.trim()) {
      setError("Yanıt alınamadı, tekrar dener misin?");
      return;
    }
    const fb = res.kind === "structured" ? res.value.feedback : null;
    const next: Chat = {
      ...c,
      messages: [...c.messages, { role: "assistant", content: reply }],
      feedback: [...c.feedback, fb],
    };
    setChat(next);
    const now = new Date();
    await store.saveSession(next);
    await store.addEvent({
      type: "practice_message",
      expressionId: c.expressionId,
      at: now.getTime(),
      date: localDateKey(now),
    });
  }

  function send(text: string, base: Chat) {
    const next: Chat = {
      ...base,
      messages: [...base.messages, { role: "user", content: text }],
      feedback: [...base.feedback, null],
    };
    setChat(next);
    void store.saveSession(next);
    void run(next);
  }

  function pickMode(mode: PracticeMode) {
    if (mode === "expression") {
      setPicking(true);
    } else if (mode === "free") {
      setChat(newChat("free"));
    } else {
      const target = pickChallengeTarget(todayIds, notLearnedIds, allIds, Math.random);
      send(CHALLENGE_START, newChat("challenge", target));
    }
  }

  async function reset() {
    await store.endActiveSession();
    setChat(null);
    setPicking(false);
    setError(null);
    setLimitMsg(null);
    setStreaming("");
    if (params.get("mode") || params.get("id")) router.replace("/practice");
  }

  async function saveCode(value: string) {
    await store.setSetting("inviteCode", value);
    setCode(value);
    setCodeError(undefined);
  }

  if (!loaded) return <SkeletonRows count={3} />;

  const header = (
    <div className="flex items-center justify-between gap-2">
      <h1 className="font-heading text-h1 font-bold">Pratik</h1>
      {(chat || picking) && (
        <Button data-testid="new-chat" onClick={() => void reset()}>
          Yeni sohbet
        </Button>
      )}
    </div>
  );

  if (!code || codeError) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <InviteCodeForm message={codeError} onSave={(v) => saveCode(v)} />
      </section>
    );
  }

  if (!chat && !picking) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <EmptyState illustration="practice" title="Pratik yap" body="Yapay zekâ ile İngilizce argo pratiği yap." />
        <ModePicker onPick={pickMode} />
      </section>
    );
  }

  if (!chat) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <h2 className="font-heading text-h2 font-semibold">Bir ifade seç</h2>
        <ExpressionPicker
          todayIds={todayIds}
          notLearnedIds={notLearnedIds}
          onPick={(id) => {
            setPicking(false);
            setChat(newChat("expression", id));
          }}
        />
      </section>
    );
  }

  const target = chat.expressionId ? getExpression(chat.expressionId) : undefined;
  const userTurns = chat.messages.filter((m) => m.role === "user").length;
  const full =
    userTurns >= MAX_USER_TURNS && chat.messages[chat.messages.length - 1].role === "assistant";
  const blockedMsg = limitMsg ?? (!online ? "Pratik için internet gerekli." : null);

  return (
    <section className="flex flex-col gap-4">
      {header}
      {target && (
        <div
          data-testid="target"
          className="flex items-center gap-3 rounded-card border border-border bg-surface px-3 py-2"
        >
          <CategoryBadge category={target.category} />
          <span className="flex flex-col">
            <span className="font-heading text-body-lg font-semibold">{target.term}</span>
            <span className="text-small text-muted">{target.meaningTr}</span>
          </span>
        </div>
      )}
      <ChatThread
        messages={chat.messages}
        feedback={chat.feedback}
        expressionId={chat.expressionId}
        streaming={streaming}
        pending={pending}
        error={error}
        onRetry={() => void run(chat)}
        mascot={showMascot === true}
      />
      {full ? (
        <div className="flex flex-col items-start gap-2">
          <p data-testid="chat-full" className="text-muted">
            Bu sohbet doldu — Yeni sohbet başlat
          </p>
          <Button variant="primary" onClick={() => void reset()}>
            Yeni sohbet başlat
          </Button>
        </div>
      ) : (
        <>
          {blockedMsg && (
            <p
              data-testid="chat-blocked"
              role="status"
              className="inline-flex items-center gap-2 text-small font-medium text-muted"
            >
              {!online && !limitMsg && <WifiOff size={16} aria-hidden="true" />}
              {blockedMsg}
            </p>
          )}
          {remaining !== null && (
            <p data-testid="remaining" className="text-right text-small text-muted">
              Bugün kalan: {remaining}
            </p>
          )}
          <MessageInput
            loading={pending}
            disabled={pending || !!blockedMsg || (!!error && chat.messages[chat.messages.length - 1].role === "user")}
            onSend={(t) => send(t, chat)}
          />
        </>
      )}
    </section>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<SkeletonRows count={3} />}>
      <Practice />
    </Suspense>
  );
}

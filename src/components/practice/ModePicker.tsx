import { MessageCircle, Sparkles, Zap, type LucideIcon } from "lucide-react";
import type { PracticeMode } from "@/practice/types";

const MODES: { mode: PracticeMode; title: string; hint: string; Icon: LucideIcon }[] = [
  { mode: "free", title: "Serbest sohbet", hint: "İstediğin konuda İngilizce sohbet et.", Icon: MessageCircle },
  { mode: "expression", title: "İfade pratiği", hint: "Seçtiğin bir ifadeyi cümle içinde kullan.", Icon: Sparkles },
  { mode: "challenge", title: "Hızlı görev", hint: "Kısa bir senaryoya doğal bir cevap ver.", Icon: Zap },
];

export function ModePicker({ onPick }: { onPick: (mode: PracticeMode) => void }) {
  return (
    <ul className="flex flex-col gap-3">
      {MODES.map(({ mode, title, hint, Icon }) => (
        <li key={mode}>
          <button
            type="button"
            data-testid={`mode-${mode}`}
            onClick={() => onPick(mode)}
            className="flex min-h-11 w-full items-center gap-3 rounded-card border border-border bg-surface p-4 text-left"
          >
            <Icon size={24} aria-hidden="true" className="shrink-0 text-accent-text" />
            <span className="flex flex-col">
              <span className="font-heading text-body-lg font-semibold">{title}</span>
              <span className="text-small text-muted">{hint}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

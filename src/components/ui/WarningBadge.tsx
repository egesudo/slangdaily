import {
  AlertTriangle,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";
import { WARNING_LABELS_TR, type Warning } from "@/content/schema";

const ICONS: Record<Warning, LucideIcon> = {
  informal: MessageCircle,
  offensive: AlertTriangle,
  "region-specific": MapPin,
  outdated: Clock,
  "context-dependent": Info,
};

export function WarningBadge({ warning }: { warning: Warning }) {
  const Icon = ICONS[warning];
  const color = warning === "offensive" ? "text-danger border-danger" : "text-muted border-border";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-small font-medium ${color}`}
    >
      <Icon size={14} aria-hidden="true" />
      {WARNING_LABELS_TR[warning]}
    </span>
  );
}

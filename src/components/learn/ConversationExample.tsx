import type { Expression } from "@/content/schema";

export function ConversationExample({
  example,
  animate = false,
}: {
  example: Expression["examples"][number];
  animate?: boolean;
}) {
  return (
    <div>
      <ul className="flex flex-col gap-2">
        {example.lines.map((line, i) => {
          const a = line.speaker === "A";
          return (
            <li
              key={i}
              className={`max-w-[85%] rounded-card border border-border px-3 py-2 text-body ${
                a ? "self-start bg-surface" : "self-end bg-border"
              } ${animate ? `anim-bubble-in ${a ? "from-left" : "from-right"}` : ""}`}
              style={animate ? { animationDelay: `${i * 80}ms` } : undefined}
            >
              <span className="sr-only">{line.speaker}: </span>
              {line.text}
            </li>
          );
        })}
      </ul>
      {example.noteTr && <p className="mt-2 text-small text-muted">{example.noteTr}</p>}
    </div>
  );
}

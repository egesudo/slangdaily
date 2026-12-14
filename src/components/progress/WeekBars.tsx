import type { Stats } from "@/lib/stats";

const DAY_INITIALS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"]; // by Date#getDay()

function dayInitial(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return DAY_INITIALS[new Date(y, m - 1, d).getDay()];
}

const BAR_W = 28;
const GAP = 14;
const CHART_H = 96;
const DOT_ROW_H = 16;
const LABEL_H = 20;

export function WeekBars({ week }: { week: Stats["week"] }) {
  const max = Math.max(1, ...week.map((d) => d.learned));
  const width = week.length * (BAR_W + GAP) - GAP;
  const height = CHART_H + DOT_ROW_H + LABEL_H;
  const label =
    "Son 7 gün: " +
    week.map((d) => `${dayInitial(d.date)} ${d.learned} öğrenilen, ${d.practice} pratik mesajı`).join("; ");

  return (
    <div>
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full text-ink"
      >
        {week.map((d, i) => {
          const x = i * (BAR_W + GAP);
          const h = d.learned === 0 ? 2 : (d.learned / max) * (CHART_H - 8);
          return (
            <g key={d.date}>
              <rect
                x={x}
                y={CHART_H - h}
                width={BAR_W}
                height={h}
                rx={6}
                className="grow-in"
                style={{ animationDelay: `${i * 30}ms` }}
                fill="var(--accent)"
                stroke="currentColor"
                strokeWidth={2}
              />
              {Array.from({ length: Math.min(d.practice, 3) }, (_, k) => (
                <circle
                  key={k}
                  cx={x + BAR_W / 2 - (Math.min(d.practice, 3) - 1) * 5 + k * 10}
                  cy={CHART_H + DOT_ROW_H / 2}
                  r={3}
                  fill="currentColor"
                />
              ))}
              <text
                x={x + BAR_W / 2}
                y={height - 4}
                textAnchor="middle"
                fontSize={11}
                fill="var(--muted)"
              >
                {dayInitial(d.date)}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only-table">
        <caption>Son 7 gün</caption>
        <thead>
          <tr>
            <th>Gün</th>
            <th>Öğrenilen</th>
            <th>Pratik mesajı</th>
          </tr>
        </thead>
        <tbody>
          {week.map((d) => (
            <tr key={d.date}>
              <td>{d.date}</td>
              <td>{d.learned}</td>
              <td>{d.practice}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

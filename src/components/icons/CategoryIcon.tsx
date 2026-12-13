import type { ReactNode } from "react";
import type { Category } from "@/content/schema";
import { Svg } from "./Svg";

// Outline drawings on a shared 24px grid (≈3px padding, 2.25 stroke, round joins).
// Dots are zero-length round-capped strokes so they match the outline weight.
const DRAWINGS: Record<Category, ReactNode> = {
  // speech bubble with three dots
  everyday: (
    <>
      <path d="M6 4h12a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6.5L8 19.5V16H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" />
      <path d="M8.5 10h.01M12 10h.01M15.5 10h.01" />
    </>
  ),
  // four-point sparkle
  genz: <path d="M12 3c.6 4.6 2.4 6.4 9 9-6.6 2.6-8.4 4.4-9 9-.6-4.6-2.4-6.4-9-9 6.6-2.6 8.4-4.4 9-9z" />,
  // globe
  internet: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.6 2.5 3.8 5.5 3.8 9s-1.2 6.5-3.8 9c-2.6-2.5-3.8-5.5-3.8-9S9.4 5.5 12 3z" />
    </>
  ),
  // heart
  dating: (
    <path d="M12 20.5S3 15 3 8.8a4.8 4.8 0 0 1 9-2.4 4.8 4.8 0 0 1 9 2.4C21 15 12 20.5 12 20.5z" />
  ),
  // two people
  friends: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20v-.5a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v.5" />
      <path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2" />
      <path d="M18.5 14.6a5 5 0 0 1 2.5 4.4v1" />
    </>
  ),
  // smiling face
  reactions: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14.2c1 1.5 2.4 2.3 4 2.3s3-.8 4-2.3" />
      <path d="M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  // gamepad
  gaming: (
    <>
      <path d="M7.5 7h9a5 5 0 0 1 4.9 4l.6 4.5a2.8 2.8 0 0 1-4.9 2.1L15.5 15.5h-7l-1.6 2.1A2.8 2.8 0 0 1 2 15.5L2.6 11A5 5 0 0 1 7.5 7z" />
      <path d="M7.5 10.2v3.2M5.9 11.8h3.2" />
      <path d="M15.5 11.2h.01M17.7 13.4h.01" />
    </>
  ),
  // quotation marks
  sentences: (
    <>
      <path d="M4 12V8.5A2.5 2.5 0 0 1 6.5 6H8a2 2 0 0 1 2 2v4H4z" />
      <path d="M10 12c0 3-1.4 4.8-4 6" />
      <path d="M14 12V8.5A2.5 2.5 0 0 1 16.5 6H18a2 2 0 0 1 2 2v4h-6z" />
      <path d="M20 12c0 3-1.4 4.8-4 6" />
    </>
  ),
};

export function CategoryIcon({
  category,
  size = 20,
  className,
}: {
  category: Category;
  size?: number;
  className?: string;
}) {
  return (
    <Svg size={size} className={className}>
      {DRAWINGS[category]}
    </Svg>
  );
}

import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { CATEGORY_LABELS_TR, type Category } from "@/content/schema";

// Full class names so Tailwind can see them.
export const CATEGORY_BG: Record<Category, string> = {
  everyday: "bg-cat-everyday",
  genz: "bg-cat-genz",
  internet: "bg-cat-internet",
  dating: "bg-cat-dating",
  friends: "bg-cat-friends",
  reactions: "bg-cat-reactions",
  gaming: "bg-cat-gaming",
  sentences: "bg-cat-sentences",
};

/** Category colour as a filled round badge with an ink icon (never a coloured stroke on the surface). */
export function CategoryBadge({ category, size = 20 }: { category: Category; size?: number }) {
  return (
    <span
      aria-hidden="true"
      data-testid={`cat-badge-${category}`}
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-cat-ink shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] ${CATEGORY_BG[category]}`}
    >
      <CategoryIcon category={category} size={Math.round(size * 0.62)} />
    </span>
  );
}

export function CategoryChip({ category }: { category: Category }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-small font-semibold text-cat-ink ${CATEGORY_BG[category]}`}
    >
      <CategoryIcon category={category} size={16} className="shrink-0" />
      {CATEGORY_LABELS_TR[category]}
    </span>
  );
}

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

export function CategoryDot({ category }: { category: Category }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-3 shrink-0 rounded-full border border-ink ${CATEGORY_BG[category]}`}
    />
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

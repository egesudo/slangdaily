"use client";

import { Heart } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { useFavorites } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

export function FavoriteButton({ expressionId }: { expressionId: string }) {
  const store = useUserStore();
  const isFav = useFavorites()?.has(expressionId) ?? false;
  return (
    <IconButton
      data-testid="favorite"
      aria-label={isFav ? "Favorilerden çıkar" : "Favorilere ekle"}
      aria-pressed={isFav}
      onClick={() => void store.toggleFavorite(expressionId)}
    >
      <Heart size={20} aria-hidden="true" className={isFav ? "fill-current" : ""} />
    </IconButton>
  );
}

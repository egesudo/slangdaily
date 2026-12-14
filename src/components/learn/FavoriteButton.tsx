"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { useFavorites } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

export function FavoriteButton({ expressionId, passive = false }: { expressionId: string; passive?: boolean }) {
  const store = useUserStore();
  const isFav = useFavorites()?.has(expressionId) ?? false;
  // Pop only when the user turns the favorite on, never on initial render.
  const [popped, setPopped] = useState(false);
  return (
    <IconButton
      data-testid={passive ? undefined : "favorite"}
      aria-label={isFav ? "Favorilerden çıkar" : "Favorilere ekle"}
      aria-pressed={isFav}
      className={popped ? "pop" : ""}
      onClick={() => {
        setPopped(!isFav);
        void store.toggleFavorite(expressionId);
      }}
    >
      <Heart size={20} aria-hidden="true" className={isFav ? "fill-current" : ""} />
    </IconButton>
  );
}

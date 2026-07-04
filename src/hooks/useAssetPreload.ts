"use client";

import { useEffect, useState } from "react";
import { preloadAssets } from "@/engine/preload";

type LoadState = "loading" | "loaded" | "error";

export function useAssetPreload(assets: readonly string[]) {
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    preloadAssets(assets)
      .then(() => {
        if (cancelled) return;
        setLoadState("loaded");
        setError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadState("error");
        setError("Failed to load game assets. Please refresh the page.");
      });

    return () => {
      cancelled = true;
    };
  }, [assets]);

  return { isReady: loadState === "loaded", error };
}

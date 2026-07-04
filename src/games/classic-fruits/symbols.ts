import type { SymbolDefinition } from "@/engine/types";

export const CLASSIC_FRUIT_SYMBOLS: SymbolDefinition[] = [
  { id: "cherry", label: "Cherry", display: "🍒", payout: 2, weight: 22 },
  { id: "lemon", label: "Lemon", display: "🍋", payout: 3, weight: 20 },
  { id: "watermelon", label: "Watermelon", display: "🍉", payout: 5, weight: 16 },
  { id: "star", label: "Star", display: "⭐", payout: 8, weight: 10 },
  { id: "diamond", label: "Diamond", display: "💎", payout: 15, weight: 6 },
  { id: "seven", label: "Lucky Seven", display: "7️⃣", payout: 25, weight: 3 },
  { id: "wild", label: "Wild", display: "🃏", payout: 0, weight: 3, isWild: true },
  { id: "scatter", label: "Scatter", display: "🎰", payout: 0, weight: 2, isScatter: true },
];

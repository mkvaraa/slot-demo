import type { Payline } from "@/engine/types";

export const CLASSIC_FRUIT_PAYLINES: Payline[] = [
  {
    id: "middle",
    positions: [
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
      { row: 1, col: 4 },
    ],
  },
  {
    id: "top",
    positions: [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 0, col: 3 },
      { row: 0, col: 4 },
    ],
  },
  {
    id: "bottom",
    positions: [
      { row: 2, col: 0 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 2, col: 4 },
    ],
  },
  {
    id: "v-shape",
    positions: [
      { row: 0, col: 0 },
      { row: 1, col: 1 },
      { row: 2, col: 2 },
      { row: 1, col: 3 },
      { row: 0, col: 4 },
    ],
  },
  {
    id: "inverted-v",
    positions: [
      { row: 2, col: 0 },
      { row: 1, col: 1 },
      { row: 0, col: 2 },
      { row: 1, col: 3 },
      { row: 2, col: 4 },
    ],
  },
];

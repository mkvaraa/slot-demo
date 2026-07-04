export type Popup =
  | { type: "free-spins"; awarded: number }
  | { type: "big-win"; amount: number };

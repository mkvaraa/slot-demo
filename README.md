# Slot Demo

A slot-machine demo built on a reusable engine. Written with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS**.

The goal of the codebase is not one polished slot but a **generic core** that lets you add new games by shipping a single `SlotGameDefinition` object.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to play the demo game (`classic-fruits`).

## Features

- **Reusable engine** – board generation, payline evaluation, weighted RNG, animation config all data-driven from `SlotGameDefinition`.
- **Backend adapter** – swap the mock for a real HTTP backend via `NEXT_PUBLIC_USE_MOCK=0` and `NEXT_PUBLIC_API_BASE_URL`. Timeouts, aborts, and typed errors handled uniformly.
- **Session-aware mock** – tracks balance per session, guards against invalid bet / insufficient funds / stale roundId, plants winning lines to make the demo feel like a real slot.
- **State via `useReducer`** – explicit `SPIN_REQUESTED / SPIN_RESULT / ANIMATION_COMPLETED / GAMBLE_OPENED / GAMBLE_PICKED / GAMBLE_RESOLVED / ...` actions, no invalid intermediate states.
- **Card-pick gamble** – classic double flow: pick left or right card, both flip to reveal the winning side, chain doubles while you keep winning. Winning side is generated on the server (`pick` in `DoubleRequest`, `winningSide` in `DoubleResponse`).
- **Popup queue** – free spins and big win via a single `PopupManager`; the gamble flow lives in its own modal.
- **Reel animation** – wait strip + landing strip with per-column stagger, driven entirely by `AnimationConfig` in the game def.

## Project structure

```
src/
├── engine/                # Reusable core: no game-specific logic here
│   ├── types.ts           # SlotGameDefinition, SymbolDefinition, Payline, ...
│   ├── rng.ts             # Seedable RNG, weighted picker
│   ├── board.ts           # generateBoard, getBoardColumns, getSymbolAt
│   ├── paylines.ts        # evaluateBoard → WinLine[] / totalWin / scatterCount
│   └── preload.ts         # preloadAssets(urls)
├── api/                   # Transport layer
│   ├── types.ts           # SpinRequest/Response, DoubleRequest/Response, BackendError
│   ├── http.ts            # fetchJson (timeout / abort / typed errors)
│   ├── backend.ts         # SlotBackend interface + createBackend factory
│   ├── mockBackend.ts     # Session-aware mock built on top of the engine
│   └── httpBackend.ts     # Real HTTP backend (placeholder)
├── games/
│   └── classic-fruits/    # Concrete game: symbols, paylines, config
├── registry/
│   └── gameRegistry.ts    # gameId → SlotGameDefinition
├── context/
│   └── GameContext.tsx    # Provides game def + symbol lookup to child components
├── hooks/
│   ├── useSlotGame.ts     # Game state (reducer) + backend orchestration
│   └── useAssetPreload.ts # Preload flow
├── components/
│   ├── Board/             # Generic reels driven by GameDefinition
│   ├── Controls/          # ActionButton, SpinButton, DoubleButton, BetControl
│   ├── Popups/            # PopupShell + PopupManager + FreeSpins / BigWin
│   ├── Gamble/            # GamblePickerModal + GambleCard (3D flip)
│   ├── UI/                # Loader, ErrorMessage, BalanceHud
│   └── SlotGame.tsx       # Top-level composition
├── types/
│   └── popup.ts           # Discriminated union of popup payloads
└── app/                   # Next.js App Router
    ├── layout.tsx
    ├── page.tsx           # Server component, renders <SlotGame gameId=...>
    └── globals.css
```

## Adding a new slot game

1. Create `src/games/<my-game>/`:
   - `symbols.ts` – `SymbolDefinition[]` with `payout`, optional `weight`, `isWild`, `isScatter`.
   - `paylines.ts` – `Payline[]` (arrays of `Position`).
   - `index.ts` – export the `SlotGameDefinition` (layout, symbols, paylines, animation, economy, freeSpins, assets).
2. Register it in `src/registry/gameRegistry.ts`.
3. Point a route at it: `<SlotGame gameId="my-game" />`.

No changes needed in `engine/`, `api/`, `components/`, `hooks/`.

## Backend contract

```ts
interface SlotBackend {
  spin(req: SpinRequest, signal?: AbortSignal): Promise<SpinResponse>;
  double(req: DoubleRequest, signal?: AbortSignal): Promise<DoubleResponse>;
}

interface SpinResponse {
  roundId: string;
  board: SymbolId[][];
  winLines: WinLinePayload[];
  totalWin: number;
  balanceAfter: number;      // server is the source of truth
  freeSpinsAwarded: number;
  gambleAvailable: boolean;
}

type GambleSide = "left" | "right";

interface DoubleRequest {
  gameId: string;
  sessionId: string;
  roundId: string;
  pick: GambleSide;          // player's card choice
}

interface DoubleResponse {
  roundId: string;
  won: boolean;
  winningSide: GambleSide;   // revealed by server, client just flips the cards
  totalWin: number;
  balanceAfter: number;
  gambleAvailable: boolean;  // true while the player keeps winning
}
```

`double` operates on the last `roundId`, not a client-supplied amount, so the balance can’t be forged from the client. The winning side is decided server-side and only revealed in the response, so the client can’t peek before picking.

## Gamble flow

1. After a winning spin the **DOUBLE** button appears.
2. Clicking it opens the gamble modal with two face-down cards (`L` / `R`).
3. The player picks one → request goes out with `pick`.
4. Server responds with `winningSide` and `won`; both cards flip at the same time, the picked card is highlighted, winning card is green (💎), losing card is red (💀).
5. On win: `COLLECT` returns to the reels, `DOUBLE AGAIN` starts a new pick with the doubled stake — as long as the server still returns `gambleAvailable: true`.
6. On loss: only `COLLECT` is shown; balance has already been debited.

## Environment variables

| Variable                    | Default        | Meaning                          |
| --------------------------- | -------------- | -------------------------------- |
| `NEXT_PUBLIC_USE_MOCK`      | `1`            | `0` to use `httpBackend`.        |
| `NEXT_PUBLIC_API_BASE_URL`  | `/api`         | Base URL for real backend calls. |

## Roadmap (not yet implemented)

- Unit tests for `engine/paylines` and `useSlotGame` reducer.
- Autospin / turbo mode.
- Sound engine driven by the game def.
- i18n dictionaries per game.
- Per-game themes via CSS variables.

## Deploy

```bash
npm run build
npm start
```

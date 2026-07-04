import { SlotGame } from "@/components/SlotGame";
import { DEFAULT_GAME_ID } from "@/registry/gameRegistry";

export default function Page() {
  return <SlotGame gameId={DEFAULT_GAME_ID} />;
}

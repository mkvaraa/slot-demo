import type { Popup } from "@/types/popup";
import { FreeSpinsPopup } from "./FreeSpinsPopup";
import { BigWinPopup } from "./BigWinPopup";

interface PopupManagerProps {
  popup: Popup | null;
  onDismiss: () => void;
}

export function PopupManager({ popup, onDismiss }: PopupManagerProps) {
  if (!popup) return null;

  switch (popup.type) {
    case "free-spins":
      return <FreeSpinsPopup awarded={popup.awarded} onClose={onDismiss} />;
    case "big-win":
      return <BigWinPopup amount={popup.amount} onClose={onDismiss} />;
    default: {
      const _exhaustive: never = popup;
      return _exhaustive;
    }
  }
}

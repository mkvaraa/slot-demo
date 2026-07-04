import { PopupShell } from "./PopupShell";

interface FreeSpinsPopupProps {
  awarded: number;
  onClose: () => void;
}

export function FreeSpinsPopup({ awarded, onClose }: FreeSpinsPopupProps) {
  return (
    <PopupShell
      title="FREE SPINS!"
      description={`You won ${awarded} free spins!`}
      onClose={onClose}
    />
  );
}

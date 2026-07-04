import { ActionButton } from "./ActionButton";

interface SpinButtonProps {
  onClick: () => void;
  disabled: boolean;
  loading: boolean;
}

export function SpinButton({ onClick, disabled, loading }: SpinButtonProps) {
  return (
    <ActionButton
      onClick={onClick}
      disabled={disabled}
      loading={loading}
      variant="primary"
      loadingLabel="SPINNING..."
    >
      SPIN
    </ActionButton>
  );
}

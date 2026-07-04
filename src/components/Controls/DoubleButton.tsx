import { ActionButton } from "./ActionButton";

interface DoubleButtonProps {
  onClick: () => void;
  disabled: boolean;
  loading: boolean;
}

export function DoubleButton({ onClick, disabled, loading }: DoubleButtonProps) {
  return (
    <ActionButton
      onClick={onClick}
      disabled={disabled}
      loading={loading}
      variant="secondary"
      loadingLabel="DOUBLING..."
    >
      DOUBLE
    </ActionButton>
  );
}

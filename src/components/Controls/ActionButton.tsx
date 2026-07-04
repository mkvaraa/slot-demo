import type { ReactNode } from "react";

type ActionButtonVariant = "primary" | "secondary" | "ghost";

interface ActionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: ActionButtonVariant;
  children: ReactNode;
  loadingLabel?: string;
  className?: string;
  type?: "button" | "submit";
}

const VARIANT_STYLES: Record<ActionButtonVariant, string> = {
  primary: "bg-green-600 hover:bg-green-500",
  secondary: "bg-purple-600 hover:bg-purple-500",
  ghost: "bg-gray-700 hover:bg-gray-600",
};

export function ActionButton({
  onClick,
  disabled = false,
  loading = false,
  variant = "primary",
  children,
  loadingLabel,
  className = "",
  type = "button",
}: ActionButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`
        w-full max-w-xs rounded-lg px-6 py-3 text-sm font-bold text-white transition-all
        sm:w-auto sm:text-base
        ${isDisabled ? "cursor-not-allowed bg-gray-600 opacity-80" : VARIANT_STYLES[variant]}
        ${className}
      `}
    >
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}

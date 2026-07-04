import type { ReactNode } from "react";
import { ActionButton } from "@/components/Controls/ActionButton";

interface PopupShellProps {
  title: string;
  titleClassName?: string;
  description: ReactNode;
  actionLabel?: string;
  onClose: () => void;
}

export function PopupShell({
  title,
  titleClassName = "text-yellow-400",
  description,
  actionLabel = "OK",
  onClose,
}: PopupShellProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-sm rounded-xl bg-gray-900 p-6 text-center shadow-xl sm:p-8">
        <h2 className={`text-xl font-bold sm:text-2xl ${titleClassName}`}>
          {title}
        </h2>
        <div className="mt-2 text-sm text-gray-300 sm:text-base">
          {description}
        </div>
        <div className="mt-6 flex justify-center">
          <ActionButton onClick={onClose} variant="primary">
            {actionLabel}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

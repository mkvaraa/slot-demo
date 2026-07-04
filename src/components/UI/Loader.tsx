interface LoaderProps {
  label?: string;
}

export function Loader({ label = "Loading..." }: LoaderProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-4 text-white">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
      />
      <span className="text-sm sm:text-base">{label}</span>
    </div>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-sl border border-sl-error/30 bg-sl-error/10 px-6 py-5 text-center">
      <p className="text-sm text-sl-error">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-full bg-sl-error px-5 py-2 text-sm font-semibold text-white transition-colors hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}

export function Spinner() {
  return (
    <div role="status" className="grid h-full place-items-center p-6">
      <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-center">
      <p role="alert">{message}</p>
      <button type="button" className="btn" onClick={onRetry}>Retry</button>
    </div>
  );
}

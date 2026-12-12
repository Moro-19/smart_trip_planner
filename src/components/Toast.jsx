import { useEffect } from "react";
import { useTrip } from "../context/TripContext";

const TOAST_DURATION_MS = 4000;

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const color = toast.type === "success" ? "bg-green-700" : "bg-red-700";

  return (
    <div
      className={`flex items-center gap-3 rounded-lg px-4 py-3 text-white shadow-lg ${color}`}
    >
      <p className="flex-1 text-sm">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded px-2 text-lg leading-none hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white"
      >
        ×
      </button>
    </div>
  );
}

export default function Toast() {
  const { toasts, dismissToast } = useTrip();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}

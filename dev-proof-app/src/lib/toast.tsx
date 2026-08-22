"use client";

import { toast } from "sonner";

const DURATION_MS = 10000;

function ToastContent({
  message,
  variant,
}: {
  message: string;
  variant: "success" | "error";
}) {
  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-md border border-border bg-surface px-4 py-3">
      <p
        className={`break-all font-mono text-xs ${
          variant === "success" ? "text-verified" : "text-red-400"
        }`}
      >
        {message}
      </p>
      <div
        className={`absolute bottom-0 left-0 h-0.5 ${
          variant === "success" ? "bg-verified" : "bg-red-400"
        }`}
        style={{
          animation: `toast-progress ${DURATION_MS}ms linear forwards`,
        }}
      />
    </div>
  );
}

export function showResultToast(
  message: string,
  variant: "success" | "error" = "success"
) {
  toast.custom(() => <ToastContent message={message} variant={variant} />, {
    duration: DURATION_MS,
  });
}
import { useEffect, useState } from "react";

export const AI_WAIT_MS = 90_000;
export const AI_WAIT_NOTICE = "This is taking longer than usual. Axiora is still working. Please wait; your result will appear here.";

/** Only a notice timer: never cancel, replay, or discard a pending generation. */
export function scheduleAiNotice(show: () => void) {
  const timer = setTimeout(show, AI_WAIT_MS);
  return () => clearTimeout(timer);
}

export function useAiWaitNotice(pending: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (pending) return scheduleAiNotice(() => setSlow(true));
    return undefined;
  }, [pending]);
  return pending && slow;
}

/** Do not expose provider response bodies or internal configuration in toasts. */
export function aiFailureMessage(error: Error) {
  if (error.message.includes("402") || error.message.includes("payment_required")) {
    return "AI is temporarily unavailable because its credit allowance is exhausted. Your input is unchanged.";
  }
  return "Axiora couldn't finish this AI request. Your input is unchanged. Please try again when you're ready.";
}
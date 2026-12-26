import { afterEach, expect, it, vi } from "vitest";
import { AI_WAIT_MS, aiFailureMessage, scheduleAiNotice } from "./ai-wait";

afterEach(() => vi.useRealTimers());
it("notifies at 90 seconds without ending or restarting the AI request", () => {
  vi.useFakeTimers();
  const show = vi.fn();
  const clear = scheduleAiNotice(show);
  vi.advanceTimersByTime(AI_WAIT_MS - 1);
  expect(show).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(show).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(AI_WAIT_MS);
  expect(show).toHaveBeenCalledTimes(1);
  clear();
});
it("removes the notice timer when a request finishes or unmounts", () => {
  vi.useFakeTimers();
  const show = vi.fn();
  scheduleAiNotice(show)();
  vi.advanceTimersByTime(AI_WAIT_MS);
  expect(show).not.toHaveBeenCalled();
});
it("reports credit failure without exposing provider bodies or configuration", () => {
  expect(aiFailureMessage(new Error("AI request failed (402): private provider payload"))).toContain("credit allowance");
  expect(aiFailureMessage(new Error("private provider payload"))).not.toContain("private provider payload");
});
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Mode } from "./work";

vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (fn: unknown) => fn };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/ai.server", () => ({ interpretGoalText: vi.fn() }));
import { clarifyWorkItem, correctWorkItemMode, editWorkItemGoal } from "./ai.functions";
import { interpretGoalText } from "./ai.server";

const interpretation = (mode: Mode) => ({ mode, title: "Updated", description: "Context", workstream: "Product", urgency: "NEXT" as const, steps: [], nextAction: null, possibleBlocker: null, blockerStated: false, clarifyingQuestion: null, clarifyingOptions: [], reasoning: "Reason" });
function setup(decision_id: string | null = "linked", status = "COMPLETED") {
  const current = { title: "Old", description: "Old context", raw_goal: "Original goal", mode: "AMBIGUOUS", decision_id, status, completed_at: status === "COMPLETED" ? "2026-12-25T10:00:00Z" : null, user_corrections: [], blocker_confirmed: false, blocker_label: null };
  const work = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn(async () => ({ data: current, error: null })), update: vi.fn().mockReturnThis(), single: vi.fn(async () => ({ data: current, error: null })) };
  const decision = { insert: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), single: vi.fn(async () => ({ data: { id: "new-decision" }, error: null })) };
  const context = { userId: "owner", supabase: { from: (table: string) => table === "work_items" ? work : decision } };
  return { current, work, decision, context };
}
async function invoke(fn: unknown, data: Record<string, string>, context: ReturnType<typeof setup>["context"]) {
  return (fn as (input: { data: Record<string, string>; context: typeof context }) => Promise<unknown>)({ data, context });
}
beforeEach(() => vi.clearAllMocks());
describe("real work mutation handlers with mocked AI and data", () => {
  it.each<Mode>(["SIMPLE", "DECISION"])("clarification to %s retains a linked decision and completion", async (mode) => {
    const s = setup();
    vi.mocked(interpretGoalText).mockResolvedValue(interpretation(mode));
    await invoke(clarifyWorkItem, { itemId: "item", answer: "Answer" }, s.context);
    expect(s.work.select).toHaveBeenCalledWith("raw_goal, mode, decision_id, status, completed_at");
    expect(s.decision.insert).not.toHaveBeenCalled();
    expect(s.work.update).toHaveBeenCalledWith(expect.objectContaining({ decision_id: "linked", status: "COMPLETED", completed_at: s.current.completed_at }));
  });
  it("creates a decision only when clarification needs a new association", async () => {
    const s = setup(null, "UNSCHEDULED");
    vi.mocked(interpretGoalText).mockResolvedValue(interpretation("DECISION"));
    await invoke(clarifyWorkItem, { itemId: "item", answer: "Answer" }, s.context);
    expect(s.decision.insert).toHaveBeenCalledOnce();
    expect(s.work.update).toHaveBeenCalledWith(expect.objectContaining({ decision_id: "new-decision", status: "NEXT", completed_at: null }));
  });
  it("mode correction does not reopen completed work or create a duplicate decision", async () => {
    const s = setup();
    await invoke(correctWorkItemMode, { itemId: "item", mode: "DECISION" }, s.context);
    expect(s.decision.insert).not.toHaveBeenCalled();
    expect(s.work.update).toHaveBeenCalledWith(expect.objectContaining({ status: "COMPLETED", completed_at: s.current.completed_at, decision_id: "linked" }));
  });
  it("goal editing retains completion and decision associations even outside decision mode", async () => {
    const s = setup();
    vi.mocked(interpretGoalText).mockResolvedValue(interpretation("SIMPLE"));
    await invoke(editWorkItemGoal, { itemId: "item", goal: "Revised goal" }, s.context);
    expect(s.decision.insert).not.toHaveBeenCalled();
    expect(s.work.update).toHaveBeenCalledWith(expect.objectContaining({ status: "COMPLETED", completed_at: s.current.completed_at, decision_id: "linked" }));
  });
});
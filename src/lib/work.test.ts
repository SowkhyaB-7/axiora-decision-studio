import { describe, expect, it } from "vitest";
import { byNewest, byRecentlyUpdated, interpretationLifecycle, matchesSearch, needsLinkedDecision, toWorkItem, type Mode } from "./work";

const item = (over: Record<string, unknown>) =>
  toWorkItem({ id: "x", raw_goal: "", title: "", created_at: "", ...over });

describe("work interpretation lifecycle regressions", () => {
  it.each<Mode>(["SIMPLE", "AMBIGUOUS", "DEPENDENCY", "DECISION"])("does not reopen completed work when changing to %s", (mode) => {
    expect(interpretationLifecycle({ status: "COMPLETED", completed_at: "2026-12-25T10:00:00Z" }, mode, "NOW"))
      .toEqual({ status: "COMPLETED", completed_at: "2026-12-25T10:00:00Z" });
  });
  it("keeps explicit active timing during mode correction", () => {
    expect(interpretationLifecycle({ status: "NEXT", completed_at: null }, "SIMPLE").status).toBe("NEXT");
  });
  it("blocks dependency work and clears obsolete blocked/completion state when leaving it", () => {
    expect(interpretationLifecycle({ status: "NEXT", completed_at: null }, "DEPENDENCY").status).toBe("BLOCKED");
    expect(interpretationLifecycle({ status: "BLOCKED", completed_at: "stale" }, "SIMPLE")).toEqual({ status: "UNSCHEDULED", completed_at: null });
  });
  it("uses revised AI urgency only for active work", () => {
    expect(interpretationLifecycle({ status: "LATER", completed_at: null }, "SIMPLE", "NEXT").status).toBe("NEXT");
  });
  it("never creates a second decision for an existing association", () => {
    expect(needsLinkedDecision("DECISION", "existing-id")).toBe(false);
    expect(needsLinkedDecision("DECISION", null)).toBe(true);
    expect(needsLinkedDecision("SIMPLE", null)).toBe(false);
    expect(item({ mode: "SIMPLE", decision_id: "existing-id" }).decision_id).toBe("existing-id");
  });
});

describe("workspace search", () => {
  it("requires every query word to match some field, case-insensitively", () => {
    const a = item({ raw_goal: "Should we invest in family LAND now", title: "Investment timing" });
    expect(matchesSearch(a, "land timing")).toBe(true);
    expect(matchesSearch(a, "land rental")).toBe(false);
  });
  it("searches standalone decision context", () => {
    const a = { ...item({ title: "Career direction" }), context: "Two months of APM applications" };
    expect(matchesSearch(a, "apm")).toBe(true);
  });
});

describe("workspace sorting", () => {
  it("puts newest created first and missing timestamps last", () => {
    const list = [item({ id: "old", created_at: "2026-01-01" }), item({ id: "none" }), item({ id: "new", created_at: "2026-06-01" })];
    expect(list.sort(byNewest).map((i) => i.id)).toEqual(["new", "old", "none"]);
  });
  it("orders recently updated independently of creation", () => {
    const list = [
      item({ id: "a", created_at: "2026-06-01", updated_at: "2026-06-01" }),
      item({ id: "b", created_at: "2026-01-01", updated_at: "2026-07-01" }),
    ];
    expect(list.sort(byRecentlyUpdated).map((i) => i.id)).toEqual(["b", "a"]);
  });
});

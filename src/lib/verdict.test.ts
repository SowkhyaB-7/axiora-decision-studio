import { describe, expect, it } from "vitest";
import { computeAssessment, evidenceFingerprint, type EvidenceItem } from "./verdict";

const evidence = (overrides: Partial<EvidenceItem> = {}): EvidenceItem => ({
  id: "e", ref: 1, title: "Observation", raw_text: "Source fact", category: "CUSTOMER",
  direction: "SUPPORTS", strength: "MODERATE", takeaway: null, created_at: "2026-12-26", ...overrides,
});
const ready = () => [evidence({ id: "c", strength: "STRONG" }), evidence({ id: "t", category: "TECHNICAL" }), evidence({ id: "b", category: "BUSINESS" })];

describe("deterministic verdict rules (unchanged)", () => {
  it.each([0, 1, 2])("refuses a verdict with %i items", (n) => {
    expect(computeAssessment(ready().slice(0, n)).verdict).toBe("INSUFFICIENT_EVIDENCE");
  });
  it("requires at least two substantive items", () => {
    expect(computeAssessment([evidence(), evidence({ strength: "WEAK" }), evidence({ strength: "WEAK" })]).verdict).toBe("INSUFFICIENT_EVIDENCE");
  });
  it("prioritizes minimum volume over an otherwise real conflict", () => {
    const result = computeAssessment([evidence(), evidence({ direction: "CONTRADICTS" })]);
    expect(result.verdict).toBe("INSUFFICIENT_EVIDENCE");
    expect(result.isConflict).toBe(true);
  });
  it("does not average opposing substantive evidence", () => {
    const result = computeAssessment([...ready(), evidence({ direction: "CONTRADICTS", strength: "STRONG" })]);
    expect(result.verdict).toBe("EVIDENCE_CONFLICT");
    expect(result.confidence).toBe("Low");
    expect(result.ruleTrace.join(" ")).toContain("will not blend");
  });
  it("weak contradiction does not block READY", () => {
    expect(computeAssessment([...ready(), evidence({ direction: "CONTRADICTS", strength: "WEAK" })]).verdict).toBe("READY");
  });
  it("substantive opposition without support is NOT_READY", () => {
    expect(computeAssessment(ready().map((e) => ({ ...e, direction: "CONTRADICTS" }))).verdict).toBe("NOT_READY");
  });
  it("two missing categories are NOT_READY", () => {
    expect(computeAssessment([evidence(), evidence(), evidence()]).verdict).toBe("NOT_READY");
  });
  it("one missing category is ALMOST_READY even with strong support", () => {
    expect(computeAssessment([evidence({ strength: "STRONG" }), evidence(), evidence({ category: "TECHNICAL" })]).verdict).toBe("ALMOST_READY");
  });
  it("weak evidence does not cover a category", () => {
    expect(computeAssessment([evidence(), evidence({ category: "TECHNICAL" }), evidence({ category: "BUSINESS", strength: "WEAK" })]).uncoveredCategories).toEqual(["BUSINESS"]);
  });
  it("READY requires support in volume and at least one strong source", () => {
    expect(computeAssessment(ready()).verdict).toBe("READY");
    expect(computeAssessment(ready().map((e) => ({ ...e, strength: "MODERATE" }))).verdict).toBe("ALMOST_READY");
    expect(computeAssessment(ready().map((e) => e.category === "BUSINESS" ? { ...e, direction: "NEUTRAL" } : e)).verdict).toBe("ALMOST_READY");
  });
  it("all neutral evidence cannot produce READY", () => {
    expect(computeAssessment(ready().map((e) => ({ ...e, direction: "NEUTRAL" }))).verdict).toBe("ALMOST_READY");
  });
  it("DECIDED retains underlying evidence assessment and trace", () => {
    const result = computeAssessment([...ready(), evidence({ direction: "CONTRADICTS" })], { decided: true });
    expect(result.verdict).toBe("DECIDED");
    expect(result.isConflict).toBe(true);
    expect(result.contradicting).toHaveLength(1);
    expect(result.ruleTrace[0]).toContain("locked");
  });
  it("confidence is low for none, medium for coverage, high for multiple strong sources", () => {
    expect(computeAssessment([]).confidence).toBe("Low");
    expect(computeAssessment(ready()).confidence).toBe("Medium");
    expect(computeAssessment([...ready(), evidence({ strength: "STRONG" })]).confidence).toBe("High");
  });
  it("keeps sources partitioned without altering input", () => {
    const items = [evidence(), evidence({ direction: "CONTRADICTS" }), evidence({ direction: "NEUTRAL" })];
    const before = structuredClone(items);
    const result = computeAssessment(items);
    expect([result.supporting.length, result.contradicting.length, result.neutral.length]).toEqual([1, 1, 1]);
    expect(items).toEqual(before);
    expect(result.total).toBe(3);
  });
  it("fingerprints are order-independent and change with reasoning fields", () => {
    const items = ready();
    expect(evidenceFingerprint(items)).toBe(evidenceFingerprint([...items].reverse()));
    expect(evidenceFingerprint(items)).not.toBe(evidenceFingerprint(items.map((e) => ({ ...e, takeaway: "Changed fact" }))));
  });
});
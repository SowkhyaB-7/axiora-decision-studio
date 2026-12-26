import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../integrations/supabase/types";
import { describe, expect, it, vi } from "vitest";
import { deleteEvidence } from "./evidence-delete";

function setup({ path = "owner/decision/source.pdf", shared = false, readFails = false, sharedFails = false, storageFails = false, deleteFails = false } = {}) {
  const events: string[] = [];
  let operation = "read";
  const chain = {
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), neq: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(),
    single: vi.fn(async () => ({ data: { source_storage_path: path || null }, error: readFails ? new Error("denied") : null })),
    delete: vi.fn(function () { operation = "delete"; return chain; }),
    then: (resolve: (value: unknown) => unknown) => {
      if (operation === "delete") {
        events.push("delete-row");
        return Promise.resolve({ error: deleteFails ? new Error("row failure") : null }).then(resolve);
      }
      return Promise.resolve({ data: shared ? [{ id: "other" }] : [], error: sharedFails ? new Error("lookup failure") : null }).then(resolve);
    },
  };
  const remove = vi.fn(async () => { events.push("remove-file"); return { error: storageFails ? new Error("storage failure") : null }; });
  const from = vi.fn(() => chain);
  const client = { from, storage: { from: vi.fn(() => ({ remove })) } } as unknown as SupabaseClient<Database>;
  return { client, chain, remove, events };
}

describe("RLS-scoped evidence deletion", () => {
  it("cleans an unshared source before deleting only the requested decision's evidence", async () => {
    const s = setup();
    await deleteEvidence(s.client, "decision", "evidence");
    expect(s.events).toEqual(["remove-file", "delete-row"]);
    expect(s.remove).toHaveBeenCalledWith(["owner/decision/source.pdf"]);
    expect(s.chain.eq).toHaveBeenCalledWith("id", "evidence");
    expect(s.chain.eq).toHaveBeenCalledWith("decision_id", "decision");
  });
  it("retains a source referenced by another evidence item", async () => {
    const s = setup({ shared: true });
    await deleteEvidence(s.client, "decision", "evidence");
    expect(s.remove).not.toHaveBeenCalled();
    expect(s.events).toEqual(["delete-row"]);
  });
  it("pasted evidence needs no storage operation", async () => {
    const s = setup({ path: "" });
    await deleteEvidence(s.client, "decision", "evidence");
    expect(s.remove).not.toHaveBeenCalled();
    expect(s.chain.delete).toHaveBeenCalledOnce();
  });
  it.each([{ readFails: true }, { sharedFails: true }, { storageFails: true }])("keeps evidence on pre-deletion failure: %j", async (failures) => {
    const s = setup(failures);
    await expect(deleteEvidence(s.client, "decision", "evidence")).rejects.toThrow();
    expect(s.chain.delete).not.toHaveBeenCalled();
  });
  it("surfaces database failure rather than claiming success", async () => {
    const s = setup({ deleteFails: true });
    await expect(deleteEvidence(s.client, "decision", "evidence")).rejects.toThrow("row failure");
  });
});
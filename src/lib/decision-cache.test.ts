import { QueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";
import { refreshDecisionQueries } from "./decision-cache";

it("invalidates workspace, this decision and every briefing variant without touching another decision", async () => {
  const client = new QueryClient();
  const keys = [["workspace"], ["decision", "a"], ["briefing", "a", "old"], ["briefing", "a", "new"], ["decision", "b"]];
  keys.forEach((key) => client.setQueryData(key, { value: "cached" }));
  await refreshDecisionQueries(client, "a");
  expect(keys.map((key) => client.getQueryState(key)?.isInvalidated)).toEqual([true, true, true, true, false]);
});
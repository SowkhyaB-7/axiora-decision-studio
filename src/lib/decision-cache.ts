import type { QueryClient } from "@tanstack/react-query";

/** All decision mutations affect the workspace; evidence also changes briefing text. */
export async function refreshDecisionQueries(client: QueryClient, decisionId: string) {
  await Promise.all([
    client.invalidateQueries({ queryKey: ["workspace"] }),
    client.invalidateQueries({ queryKey: ["decision", decisionId] }),
    client.invalidateQueries({ queryKey: ["briefing", decisionId] }),
  ]);
}
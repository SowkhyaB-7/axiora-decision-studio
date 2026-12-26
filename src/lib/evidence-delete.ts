import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Use the caller's RLS-scoped client. Retain files shared by other evidence. */
export async function deleteEvidence(client: SupabaseClient<Database>, decisionId: string, evidenceId: string) {
  const { data: item, error: readError } = await client.from("evidence_items")
    .select("source_storage_path").eq("id", evidenceId).eq("decision_id", decisionId).single();
  if (readError) throw readError;
  if (item.source_storage_path) {
    const { data: shared, error: sharedError } = await client.from("evidence_items")
      .select("id").eq("source_storage_path", item.source_storage_path).neq("id", evidenceId).limit(1);
    if (sharedError) throw sharedError;
    if (!shared?.length) {
      // Keep the row and path available for retry if storage cleanup fails.
      const { error } = await client.storage.from("evidence-attachments").remove([item.source_storage_path]);
      if (error) throw new Error("Couldn't remove the source document. Evidence was kept; please try again.");
    }
  }
  const { error } = await client.from("evidence_items").delete().eq("id", evidenceId).eq("decision_id", decisionId);
  if (error) throw error;
}
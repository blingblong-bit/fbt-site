/**
 * Copies form leads to the admin-only "FBT Leads" page in the FIT CRM
 * (testfitsite repo, /api/public/webhooks/fbt-lead).
 *
 * Every new inquiry sends the latest 50 leads, not just itself. The CRM skips
 * the ones it already has, so anything missed while the CRM was unreachable
 * catches up on its own.
 */
const CRM_URL = "https://fitbeyondplus.com/api/public/webhooks/fbt-lead";
const TIMEOUT_MS = 5000;

export type CrmLead = { id: string; created_at: string } & Record<string, unknown>;

/** Never throws: a CRM problem must not affect the visitor's form. */
export async function sendLeadsToCrm(deps: {
  secret: string | undefined;
  loadLeads: () => Promise<CrmLead[]>;
  fetch?: typeof fetch;
}): Promise<boolean> {
  if (!deps.secret) {
    console.warn("[crm-sync] FBT_LEADS_SECRET is not set; skipping");
    return false;
  }
  try {
    const rows = await deps.loadLeads();
    if (!rows.length) return true;
    const res = await (deps.fetch ?? fetch)(CRM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-webhook-secret": deps.secret },
      body: JSON.stringify({
        leads: rows.map(({ created_at, ...lead }) => ({ ...lead, submitted_at: created_at })),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) console.error("[crm-sync] CRM refused the leads", res.status);
    return res.ok;
  } catch (error) {
    console.error("[crm-sync] Failed", error instanceof Error ? error.name : "unknown");
    return false;
  }
}

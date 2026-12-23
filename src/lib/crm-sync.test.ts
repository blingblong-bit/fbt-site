import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { sendLeadsToCrm } from "./crm-sync";

const row = { id: "lead-id", created_at: "2026-12-21T18:04:11+00:00", name: "Test" };

describe("sending leads to the CRM", () => {
  test("posts leads with the secret in a header", async () => {
    let sent: RequestInit | undefined;
    const ok = await sendLeadsToCrm({
      secret: "s",
      loadLeads: async () => [row],
      fetch: (async (_url: string, init: RequestInit) => {
        sent = init;
        return new Response("{}", { status: 200 });
      }) as typeof fetch,
    });
    assert.equal(ok, true);
    assert.equal((sent!.headers as Record<string, string>)["x-webhook-secret"], "s");
    assert.deepEqual(JSON.parse(sent!.body as string), {
      leads: [{ id: "lead-id", name: "Test", submitted_at: row.created_at }],
    });
  });
  test("a CRM outage never throws", async () => {
    const down = (async () => {
      throw new Error("down");
    }) as typeof fetch;
    assert.equal(
      await sendLeadsToCrm({ secret: "s", loadLeads: async () => [row], fetch: down }),
      false,
    );
  });
  test("does nothing without a secret", async () => {
    let loaded = false;
    await sendLeadsToCrm({
      secret: undefined,
      loadLeads: async () => {
        loaded = true;
        return [row];
      },
    });
    assert.equal(loaded, false);
  });
});

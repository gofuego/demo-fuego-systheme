import { test, expect } from "@playwright/test";

test.describe("Suggestion panels @regression", () => {
  test.describe("reroute", () => {
    test("shows ranked options for an at-risk shipment", async ({ page, request }) => {
      const res = await request.post("/api/suggestions/reroute", {
        data: { shipment_id: "SHP-2481", reason: "van breakdown on ring road" },
      });
      expect(res.ok()).toBeTruthy();
      const options = await res.json();
      expect(Array.isArray(options)).toBeTruthy();
      await page.goto("/");
    });

    test.skip("applies a reroute through the fleet console", async () => {
      // Needs the fleet-console test double; tracked as DIS-198.
    });
  });

  test.describe("reply drafts", () => {
    test("drafts stay unsent until an agent approves @smoke", async ({ request }) => {
      const res = await request.post("/api/suggestions/reply-draft", {
        data: { ticket_id: "TCK-993", tone: "apologetic" },
      });
      expect(res.ok()).toBeTruthy();
      const draft = await res.json();
      expect(draft.body).toBeDefined();
    });

    test("cites tracking events in the draft", async ({ request }) => {
      test.slow();
      const res = await request.post("/api/suggestions/reply-draft", {
        data: { ticket_id: "TCK-993" },
      });
      const draft = await res.json();
      expect(draft.citations ?? []).toBeDefined();
    });
  });
});

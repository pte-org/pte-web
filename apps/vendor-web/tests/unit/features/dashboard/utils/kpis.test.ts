import { describe, expect, it } from "vitest";
import { failed, forbidden, makeAdminDashboard } from "../testing/fixtures";
import { buildAdminKpis } from "../../../../../features/dashboard/utils/kpis";

describe("buildAdminKpis", () => {
  it("builds 4 KPI cards when all sections are OK", () => {
    const dashboard = makeAdminDashboard();
    const kpis = buildAdminKpis(dashboard, "en");

    expect(kpis.length).toBe(4);
    expect(kpis.map((k) => k.key)).toEqual([
      "totalTenants",
      "pendingApplications",
      "activeSubscriptions",
      "expiringSubscriptions",
    ]);

    expect(kpis[0]).toMatchObject({
      key: "totalTenants",
      state: "ready",
      value: "50",
      delta: {
        change: "+100%",
        direction: "up",
        tone: "good",
      },
    });

    expect(kpis[1]).toMatchObject({ key: "pendingApplications", state: "ready", value: "3" });
    expect(kpis[2]).toMatchObject({ key: "activeSubscriptions", state: "ready", value: "40" });
    // Expiring is a snapshot: no period comparison is shown for it.
    expect(kpis[3]).toMatchObject({ key: "expiringSubscriptions", state: "ready", delta: null });
  });

  it("never builds a learner or student card: students belong to their tenant only", () => {
    const keys = buildAdminKpis(makeAdminDashboard(), "en").map((k) => k.key.toLowerCase());

    expect(keys.some((key) => key.includes("learner") || key.includes("student"))).toBe(false);
  });

  it("marks cards as unavailable when a section fails with ERROR", () => {
    const dashboard = makeAdminDashboard({
      tenants: failed(),
    });

    const kpis = buildAdminKpis(dashboard, "en");
    expect(kpis[0]).toMatchObject({
      key: "totalTenants",
      state: "unavailable",
    });
    // Other cards remain ready
    expect(kpis[1].state).toBe("ready");
  });

  it("omits cards when a section is FORBIDDEN", () => {
    const dashboard = makeAdminDashboard({
      subscriptions: forbidden(),
    });

    const kpis = buildAdminKpis(dashboard, "en");
    // Subscriptions feed both the active and the expiring card.
    expect(kpis.map((k) => k.key)).toEqual(["totalTenants", "pendingApplications"]);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scheduleBookingWithDeposit } from "../../src/crm/booking-and-deposit.js";
import { MarketingStore } from "../../src/workflows/store.js";

describe("Booking Schedule & Deposit Anti-No-Show", () => {
  it("keeps booking pending_deposit without reference and confirms with verified SINPE reference + valid ICS", () => {
    const store = new MarketingStore(":memory:");
    try {
      const pending = scheduleBookingWithDeposit(store, {
        workspaceId: "ws_bk",
        businessId: "biz_loaiza",
        businessName: "Taller Luis Loaiza",
        customerName: "Carlos Méndez",
        customerPhone: "+50688881111",
        serviceLabel: "Diagnóstico alternador",
        startIsoUtc: "2026-12-28T15:00:00Z",
        durationMinutes: 60,
        depositAmountMinor: 1000000,
        currency: "CRC",
        paymentMethod: "SINPE_MOVIL",
      });
      assert.equal(pending.status, "pending_deposit");
      assert.ok(pending.ics_calendar_content.includes("BEGIN:VCALENDAR"));
      assert.ok(pending.whatsapp_confirmation.includes("SINPE_MOVIL"));

      const confirmed = scheduleBookingWithDeposit(store, {
        workspaceId: "ws_bk",
        businessId: "biz_loaiza",
        businessName: "Taller Luis Loaiza",
        customerName: "Carlos Méndez",
        customerPhone: "+50688881111",
        serviceLabel: "Diagnóstico alternador",
        startIsoUtc: "2026-12-28T15:00:00Z",
        depositAmountMinor: 1000000,
        currency: "CRC",
        paymentMethod: "SINPE_MOVIL",
        verifiedPaymentReference: "SINPE-20261228-9988",
      });
      assert.equal(confirmed.status, "confirmed_with_deposit");
      assert.ok(confirmed.whatsapp_confirmation.includes("CONFIRMADA"));
    } finally {
      store.close();
    }
  });
});

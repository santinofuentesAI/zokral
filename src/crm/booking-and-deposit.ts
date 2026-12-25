import crypto from "node:crypto";
import { nowUtc } from "../contracts/common.js";
import type { Lead } from "../contracts/crm.js";
import { AgentCrm } from "./agent-crm.js";
import { contactToken } from "./contact-token.js";
import type { MarketingStore } from "../workflows/store.js";

export type LocalDepositMethod =
  | "SINPE_MOVIL"
  | "STRIPE"
  | "SPEI"
  | "YAPPY"
  | "PSE"
  | "WEBPAY"
  | "BIZUM"
  | "ACH";

export interface ScheduleBookingInput {
  workspaceId: string;
  businessId: string;
  businessName: string;
  customerName: string;
  customerPhone: string;
  serviceLabel: string;
  startIsoUtc: string;
  durationMinutes?: number;
  depositAmountMinor?: number | null;
  currency?: string;
  paymentMethod?: LocalDepositMethod;
  verifiedPaymentReference?: string | null;
  locationText?: string | null;
  idempotencyKey?: string;
}

export interface ScheduleBookingResult {
  status: "confirmed_with_deposit" | "pending_deposit" | "confirmed_no_deposit" | "invalid_input";
  reason: string;
  lead_id: string | null;
  contact_token: string | null;
  booking_status_label: string;
  ics_calendar_content: string;
  whatsapp_confirmation: string;
  reminder_24h: string;
  reminder_2h: string;
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(raw: string): string {
  return raw.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\r?\n/g, "\\n");
}

export function scheduleBookingWithDeposit(
  store: MarketingStore,
  input: ScheduleBookingInput
): ScheduleBookingResult {
  const startDate = new Date(input.startIsoUtc);
  if (
    !input.customerName.trim() ||
    !input.customerPhone.trim() ||
    !input.serviceLabel.trim() ||
    Number.isNaN(startDate.getTime())
  ) {
    return {
      status: "invalid_input",
      reason: "Se requieren customerName, customerPhone, serviceLabel y startIsoUtc válido (ISO-8601).",
      lead_id: null,
      contact_token: null,
      booking_status_label: "invalid_input",
      ics_calendar_content: "",
      whatsapp_confirmation: "",
      reminder_24h: "",
      reminder_2h: "",
    };
  }

  const durationMin = Math.max(15, Math.min(480, input.durationMinutes ?? 60));
  const endDate = new Date(startDate.getTime() + durationMin * 60_000);
  const token = contactToken(input.businessId, input.customerPhone);
  const depositMinor = typeof input.depositAmountMinor === "number" && input.depositAmountMinor > 0
    ? Math.round(input.depositAmountMinor)
    : null;
  const currency = (input.currency ?? "USD").toUpperCase();
  const method = input.paymentMethod ?? "SINPE_MOVIL";
  const hasVerifiedRef = Boolean(input.verifiedPaymentReference?.trim());

  const status: ScheduleBookingResult["status"] = depositMinor
    ? hasVerifiedRef
      ? "confirmed_with_deposit"
      : "pending_deposit"
    : "confirmed_no_deposit";

  const idempBase =
    input.idempotencyKey?.trim() ||
    crypto
      .createHash("sha256")
      .update(`booking:${input.businessId}:${token}:${startDate.toISOString()}`)
      .digest("hex")
      .slice(0, 20);

  const crm = new AgentCrm(store);
  const intake = crm.intakeLead({
    workspaceId: input.workspaceId,
    businessId: input.businessId,
    actor: "crm:booking_deposit",
    providerLeadId: null,
    contactReference: token,
    sourceIds: ["booking_calendar"],
    campaignIds: [],
    consentBasis: "appointment_booking_request",
    selfReportedAttribution: "booking_calendar",
    idempotencyKey: `bk_lead_${idempBase}`,
  });

  const leadStatus: Lead["qualification_status"] =
    status === "confirmed_with_deposit" || status === "confirmed_no_deposit" ? "qualified" : "quoted";

  crm.transitionLeadStatus({
    workspaceId: input.workspaceId,
    businessId: input.businessId,
    leadId: intake.lead.id,
    newStatus: leadStatus,
    actor: "crm:booking_deposit",
    evidenceReference: input.verifiedPaymentReference?.trim() || `booking:${idempBase}`,
    idempotencyKey: `bk_status_${idempBase}`,
    qualificationNotes: {
      appointment_start_utc: startDate.toISOString(),
      duration_min: durationMin,
      service_label: input.serviceLabel.trim(),
      deposit_minor: depositMinor,
      currency,
      payment_method: depositMinor ? method : null,
      booking_state: status,
    },
  });

  const depositText = depositMinor
    ? `${(depositMinor / 100).toFixed(2)} ${currency} vía ${method}`
    : null;
  const location = input.locationText?.trim() || "Confirmar dirección con el negocio";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zokral//Booking Anti-No-Show//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${idempBase}@zokral.local`,
    `DTSTAMP:${formatIcsDate(new Date(nowUtc()))}`,
    `DTSTART:${formatIcsDate(startDate)}`,
    `DTEND:${formatIcsDate(endDate)}`,
    `SUMMARY:${escapeIcsText(`${input.serviceLabel} — ${input.businessName}`)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(`Reserva ${status}${depositText ? ` | Seña: ${depositText}` : ""}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  const humanDate = startDate.toISOString().replace("T", " ").slice(0, 16) + " UTC";
  const confirmation =
    status === "pending_deposit"
      ? `Hola ${input.customerName}, pre-reservamos ${input.serviceLabel} en ${input.businessName} para ${humanDate}. Para confirmar el espacio se requiere seña de ${depositText}. Envía el comprobante para bloquear tu cita.`
      : status === "confirmed_with_deposit"
        ? `Listo ${input.customerName}, tu cita de ${input.serviceLabel} en ${input.businessName} está CONFIRMADA para ${humanDate} (seña verificada ref. ${input.verifiedPaymentReference?.trim()}).`
        : `Hola ${input.customerName}, tu cita de ${input.serviceLabel} en ${input.businessName} quedó agendada para ${humanDate}.`;

  const reminder24h = `Recordatorio (24h): mañana ${humanDate} te esperamos en ${input.businessName} para ${input.serviceLabel}. Si necesitas reprogramar avísanos con tiempo.`;
  const reminder2h = `Nos vemos en 2 horas (${humanDate}) en ${input.businessName}. Ubicación: ${location}.`;

  return {
    status,
    reason:
      status === "confirmed_with_deposit"
        ? "Cita confirmada con referencia de seña verificada (AT18)."
        : status === "pending_deposit"
          ? "Cita pre-reservada pendiente de comprobante de seña para evitar no-show."
          : "Cita agendada sin seña requerida.",
    lead_id: intake.lead.id,
    contact_token: token,
    booking_status_label: status,
    ics_calendar_content: ics,
    whatsapp_confirmation: confirmation,
    reminder_24h: reminder24h,
    reminder_2h: reminder2h,
  };
}

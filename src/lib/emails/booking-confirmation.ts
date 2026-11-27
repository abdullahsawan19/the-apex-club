import { formatPrice } from "@/lib/format";

export interface BookingConfirmationEmailData {
  customerName: string;
  carTitle: string;
  sessionDate: string;
  sessionSlot: string;
  totalPrice: number;
  reference: string;
  bookingsUrl: string;
}

const longDayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatSessionDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00Z`);

  return Number.isNaN(date.getTime()) ? dateStr : longDayFormatter.format(date);
}

export function buildBookingConfirmationEmail(
  data: BookingConfirmationEmailData,
) {
  const readableDate = formatSessionDate(data.sessionDate);
  const readableTotal = formatPrice(data.totalPrice);

  const subject =
    `Booking confirmed: ${data.carTitle} on ${data.sessionDate}`.replace(
      /[\r\n]+/g,
      " ",
    );

  const rows = [
    ["Car", data.carTitle],
    ["Date", readableDate],
    ["Time", data.sessionSlot],
    ["Total paid", readableTotal],
    ["Reference", data.reference],
  ]
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 0;color:#9a9a9a;font-size:14px;border-bottom:1px solid #2a2a2a;">${escapeHtml(label)}</td>
          <td style="padding:10px 0;color:#ffffff;font-size:14px;font-weight:600;text-align:right;border-bottom:1px solid #2a2a2a;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");

  const htmlContent = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#0a0a0a;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#141414;border:1px solid #2a2a2a;border-radius:12px;">
      <tr>
        <td style="padding:28px 28px 8px 28px;">
          <p style="margin:0;color:#9a9a9a;font-size:12px;letter-spacing:3px;text-transform:uppercase;">The Apex Club</p>
          <h1 style="margin:8px 0 0 0;color:#ffffff;font-size:24px;">Your session is confirmed</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 28px;color:#d4d4d4;font-size:15px;line-height:1.6;">
          Hi ${escapeHtml(data.customerName)}, thank you for booking with us. Your payment was received and the track is yours for the hour.
        </td>
      </tr>
      <tr>
        <td style="padding:0 28px 8px 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 28px;color:#9a9a9a;font-size:13px;line-height:1.6;">
          Please arrive 15 minutes early. All times are local track time (Cairo).
        </td>
      </tr>
      <tr>
        <td style="padding:0 28px 28px 28px;">
          <a href="${escapeHtml(data.bookingsUrl)}" style="display:inline-block;background:#ffffff;color:#0a0a0a;text-decoration:none;font-weight:700;font-size:14px;padding:12px 20px;border-radius:8px;">View my bookings</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textContent = [
    "Your session is confirmed",
    "",
    `Hi ${data.customerName}, your payment was received.`,
    "",
    `Car: ${data.carTitle}`,
    `Date: ${readableDate}`,
    `Time: ${data.sessionSlot} (Cairo time)`,
    `Total paid: ${readableTotal}`,
    `Reference: ${data.reference}`,
    "",
    "Please arrive 15 minutes early.",
    `View your bookings: ${data.bookingsUrl}`,
  ].join("\n");

  return { subject, htmlContent, textContent };
}

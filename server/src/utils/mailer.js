import nodemailer from 'nodemailer';

let transporter = null;

if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send table reservation confirmation email to diner
 */
export async function sendBookingConfirmationEmail(booking) {
  const { name, email, bookingCode, date, time, guests, specialRequests } = booking;

  const subject = `Your Table Reservation at Restro is Confirmed! (${bookingCode})`;
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background: #f9fafb; margin: 0; padding: 24px; }
        .card { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #f3f4f6; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .header { background: #FF6B00; padding: 28px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; }
        .content { padding: 28px 24px; color: #1f2937; line-height: 1.6; }
        .badge { display: inline-block; background: #FFF4EC; color: #FF6B00; padding: 6px 14px; border-radius: 9999px; font-weight: bold; font-size: 14px; letter-spacing: 1px; margin-bottom: 12px; }
        .details-box { background: #fafafa; border: 1px solid #f3f4f6; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 14px; }
        .details-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eeeeee; }
        .details-row:last-child { border-bottom: none; }
        .label { color: #6b7280; }
        .value { font-weight: 600; color: #111827; }
        .footer { padding: 18px 24px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f3f4f6; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>RESTRO.</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 14px;">Bistro Royale, New York</p>
        </div>
        <div class="content">
          <div style="text-align: center;">
            <div class="badge">${bookingCode}</div>
            <h2 style="margin: 0 0 8px 0; font-size: 20px;">Reservation Confirmed</h2>
            <p style="margin: 0; color: #4b5563;">Dear ${name}, we are thrilled to welcome you to Restro.</p>
          </div>

          <div class="details-box">
            <div class="details-row">
              <span class="label">Booking Code:</span>
              <span class="value" style="color: #FF6B00; font-family: monospace;">${bookingCode}</span>
            </div>
            <div class="details-row">
              <span class="label">Date:</span>
              <span class="value">${date}</span>
            </div>
            <div class="details-row">
              <span class="label">Time:</span>
              <span class="value">${time}</span>
            </div>
            <div class="details-row">
              <span class="label">Party Size:</span>
              <span class="value">${guests} Guest${guests > 1 ? 's' : ''}</span>
            </div>
            ${specialRequests ? `
            <div class="details-row">
              <span class="label">Special Notes:</span>
              <span class="value">${specialRequests}</span>
            </div>` : ''}
          </div>

          <p style="font-size: 13px; color: #6b7280; text-align: center; margin-top: 18px;">
            If you need to reschedule or cancel your reservation, please contact us at +1 (212) 555-8492 or manage it in your Restro dashboard.
          </p>
        </div>
        <div class="footer">
          452 Bistro Royale Blvd, New York, NY 10012 &bull; &copy; ${new Date().getFullYear()} Restro
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || '"Restro Reservations" <reservations@restrobistro.com>',
        to: email,
        subject,
        html: htmlContent,
      });
      console.log(`[Email] Confirmation email sent to ${email} (Message ID: ${info.messageId})`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      console.error('[Email Error] Failed to send email via SMTP:', err.message);
      return { success: false, error: err.message };
    }
  } else {
    console.log(`\n======================================================`);
    console.log(`[EMAIL DISPATCH SIMULATION (Configure SMTP in .env for live dispatch)]`);
    console.log(`To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log(`Booking Reference: ${bookingCode}`);
    console.log(`Date & Time: ${date} at ${time} | Guests: ${guests}`);
    console.log(`======================================================\n`);
    return { success: true, simulated: true };
  }
}

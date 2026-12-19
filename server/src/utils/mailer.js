import nodemailer from "nodemailer";
import { config } from "../config.js";

let transporter = null;

function getTransporter() {
  if (!config.smtpUrl) return null;
  if (!transporter) transporter = nodemailer.createTransport(config.smtpUrl);
  return transporter;
}

/**
 * Delivers a 6-digit verification code.
 * Returns `{ delivered }` — when SMTP is not configured (development only),
 * the caller surfaces the code in the API response instead.
 */
export async function sendVerificationCode(email, code) {
  const transport = getTransporter();
  if (!transport) return { delivered: false };

  await transport.sendMail({
    from: config.smtpFrom,
    to: email,
    subject: "Your Simaxa verification code",
    text: `Your Simaxa verification code is: ${code}\n\nIt expires in 15 minutes. If you did not create a Simaxa account, ignore this email.`,
    html: `<p>Your Simaxa verification code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:.2em">${code}</p><p>It expires in 15 minutes. If you did not create a Simaxa account, ignore this email.</p>`,
  });
  return { delivered: true };
}

import nodemailer from 'nodemailer';
import config from '../config/env.js';

let transporter;

function getTransporter() {
  if (transporter !== undefined) return transporter;
  const { host, port, user, password } = config.email;
  transporter = host
    ? nodemailer.createTransport({
        host,
        port: Number(port) || 587,
        auth: user ? { user, pass: password } : undefined,
      })
    : null;
  return transporter;
}

// Falls back to a log line when SMTP is not configured (development).
export async function sendMail({ to, subject, text }) {
  const smtp = getTransporter();
  if (!smtp) {
    console.warn(`[mail disabled] To: ${to} | Subject: ${subject}`);
    if (!config.isProduction) console.warn(text);
    return false;
  }
  try {
    await smtp.sendMail({ from: config.email.user, to, subject, text });
    return true;
  } catch (error) {
    console.error('Failed to send email:', error.message);
    return false;
  }
}

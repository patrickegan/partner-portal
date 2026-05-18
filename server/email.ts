import nodemailer from "nodemailer";

const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_APP_PASSWORD = process.env.SMTP_APP_PASSWORD || "";
const SMTP_FROM_NAME = process.env.SMTP_FROM_NAME || "Patrick Egan | Spark Interactive";
const REPLY_TO_EMAIL = process.env.REPLY_TO_EMAIL || "hello@sparkinteractive.com";
const ADMIN_EMAIL = process.env.REPLY_TO_EMAIL || "hello@sparkinteractive.com";

// Default signature — overridden by DB email settings when available
export const DEFAULT_SIGNATURE = {
  name: "Patrick Egan",
  title: "Founder &amp; President",
  company: "Spark Interactive",
  phone: "805-403-3462",
  email: "hello@sparkinteractive.com",
};

function buildSignatureBlock(sig: typeof DEFAULT_SIGNATURE) {
  return `
    <table style="margin-top:32px;border-top:1px solid #2d3748;padding-top:16px;width:100%;">
      <tr>
        <td>
          <p style="margin:0;font-weight:700;color:#f1f5f9;font-size:14px;">${sig.name}</p>
          <p style="margin:2px 0;color:#94a3b8;font-size:13px;">${sig.title}, ${sig.company}</p>
          <p style="margin:2px 0;color:#94a3b8;font-size:13px;">
            <a href="tel:${sig.phone.replace(/[^0-9]/g, '')}" style="color:#f97316;text-decoration:none;">${sig.phone}</a>
            &nbsp;·&nbsp;
            <a href="mailto:${sig.email}" style="color:#f97316;text-decoration:none;">${sig.email}</a>
          </p>
        </td>
      </tr>
    </table>
  `;
}

function buildEmailWrapper(content: string, sig: typeof DEFAULT_SIGNATURE = DEFAULT_SIGNATURE) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0f1117;color:#e2e8f0;padding:32px;border-radius:8px;">
      <div style="margin-bottom:24px;border-bottom:1px solid #1e2535;padding-bottom:16px;">
        <span style="font-size:22px;font-weight:700;color:#f97316;">⚡ Spark Interactive</span>
        <span style="font-size:13px;color:#64748b;margin-left:8px;">Partner Program</span>
      </div>
      ${content}
      ${buildSignatureBlock(sig)}
      <p style="margin-top:24px;color:#4a5568;font-size:11px;border-top:1px solid #1e2535;padding-top:12px;">
        © ${new Date().getFullYear()} Spark Interactive. All rights reserved.<br/>
        You are receiving this email because you interacted with the Spark Interactive Partner Program.
      </p>
    </div>
  `;
}

function getTransporter() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: SMTP_USER,
      pass: SMTP_APP_PASSWORD,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
  fromName,
}: {
  to: string;
  subject: string;
  html: string;
  fromName?: string;
}) {
  if (!SMTP_USER || !SMTP_APP_PASSWORD) {
    console.warn("[Email] SMTP credentials not configured — skipping send");
    return;
  }
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"${fromName || SMTP_FROM_NAME}" <${SMTP_USER}>`,
    replyTo: REPLY_TO_EMAIL,
    to,
    subject,
    html,
  });
}

// ─── Email Settings type (matches DB row) ────────────────────────────────────

export type EmailSettings = {
  subject: string;
  bodyHtml: string;
  sigName: string;
  sigTitle: string;
  sigPhone: string;
  sigEmail: string;
};

// ─── Application Confirmation ─────────────────────────────────────────────────

export async function sendApplicationConfirmation(
  applicant: { firstName: string; lastName: string; email: string; companyName: string },
  settings?: EmailSettings
) {
  const sig = settings
    ? { name: settings.sigName, title: settings.sigTitle, company: "Spark Interactive", phone: settings.sigPhone, email: settings.sigEmail }
    : DEFAULT_SIGNATURE;

  const subject = settings?.subject || "Thank You for Applying to the Spark Referral Partner Program";

  const body = settings?.bodyHtml || `
    <h2 style="color:#f1f5f9;margin-bottom:8px;">Application Received!</h2>
    <p>Hi ${applicant.firstName},</p>
    <p>Thank you for signing up for the <strong>Spark Referral Partner Program</strong>. We've received your application for <strong>${applicant.companyName}</strong> and our team will review it shortly.</p>
    <p>You can expect to hear back from us within 2–3 business days. If you have any questions in the meantime, feel free to reply to this email.</p>
  `;

  await sendEmail({
    to: applicant.email,
    subject,
    html: buildEmailWrapper(body, sig),
  });
}

// ─── Admin New Application Notification ──────────────────────────────────────

export async function sendAdminNewApplicationNotification(application: {
  id: number;
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  partnerTypeReferral: number;
  partnerTypeReseller: number;
}) {
  const types = [
    application.partnerTypeReferral ? "Referral Partner" : null,
    application.partnerTypeReseller ? "Reseller/Agency Partner" : null,
  ]
    .filter(Boolean)
    .join(", ");

  const body = `
    <h2 style="color:#f1f5f9;">New Partner Application</h2>
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      <tr><td style="padding:8px 0;color:#94a3b8;width:140px;">Name</td><td style="padding:8px 0;">${application.firstName} ${application.lastName}</td></tr>
      <tr><td style="padding:8px 0;color:#94a3b8;">Company</td><td style="padding:8px 0;">${application.companyName}</td></tr>
      <tr><td style="padding:8px 0;color:#94a3b8;">Email</td><td style="padding:8px 0;">${application.email}</td></tr>
      <tr><td style="padding:8px 0;color:#94a3b8;">Partnership Type</td><td style="padding:8px 0;">${types || "Not specified"}</td></tr>
    </table>
    <p style="margin-top:24px;">Log in to the Partner Portal admin dashboard to review and take action.</p>
    <p style="color:#64748b;font-size:12px;">Application ID: #${application.id}</p>
  `;

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `New Partner Application: ${application.companyName}`,
    html: buildEmailWrapper(body),
  });
}

// ─── Approval Email ───────────────────────────────────────────────────────────

export async function sendApprovalEmail(
  partner: { firstName: string; email: string; companyName: string; loginUrl: string },
  settings?: EmailSettings
) {
  const sig = settings
    ? { name: settings.sigName, title: settings.sigTitle, company: "Spark Interactive", phone: settings.sigPhone, email: settings.sigEmail }
    : DEFAULT_SIGNATURE;

  const subject = settings?.subject || "Congratulations! Your Spark Interactive Partner Application is Approved";

  const body = settings?.bodyHtml
    ? settings.bodyHtml
        .replace(/\{\{firstName\}\}/g, partner.firstName)
        .replace(/\{\{companyName\}\}/g, partner.companyName)
        .replace(/\{\{loginUrl\}\}/g, partner.loginUrl)
    : `
    <h2 style="color:#f1f5f9;">Welcome to the Partner Program! 🎉</h2>
    <p>Hi ${partner.firstName},</p>
    <p>Great news — your application for <strong>${partner.companyName}</strong> has been approved. You're now an official Spark Interactive Referral Partner!</p>
    <p>Click the button below to access your partner dashboard and start submitting referrals:</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${partner.loginUrl}" style="background:#f97316;color:#fff;padding:14px 28px;border-radius:6px;text-decoration:none;font-weight:700;font-size:16px;">Access Partner Portal</a>
    </div>
    <p style="color:#64748b;font-size:12px;">If the button doesn't work, copy and paste this link: <a href="${partner.loginUrl}" style="color:#f97316;">${partner.loginUrl}</a></p>
  `;

  await sendEmail({
    to: partner.email,
    subject,
    html: buildEmailWrapper(body, sig),
  });
}

// ─── Rejection Email ──────────────────────────────────────────────────────────

export async function sendRejectionEmail(
  applicant: { firstName: string; email: string; companyName: string; customMessage?: string },
  settings?: EmailSettings
) {
  const sig = settings
    ? { name: settings.sigName, title: settings.sigTitle, company: "Spark Interactive", phone: settings.sigPhone, email: settings.sigEmail }
    : DEFAULT_SIGNATURE;

  const subject = settings?.subject || "Update on Your Spark Interactive Partner Application";

  const body = settings?.bodyHtml
    ? settings.bodyHtml
        .replace(/\{\{firstName\}\}/g, applicant.firstName)
        .replace(/\{\{companyName\}\}/g, applicant.companyName)
    : `
    <h2 style="color:#f1f5f9;">Application Update</h2>
    <p>Hi ${applicant.firstName},</p>
    <p>Thank you for your interest in partnering with Spark Interactive. After reviewing your application for <strong>${applicant.companyName}</strong>, we've determined that it's not the right fit at this time.</p>
    ${applicant.customMessage ? `<p>${applicant.customMessage}</p>` : ""}
    <p>We appreciate you taking the time to apply and wish you the best. You're welcome to reapply in the future if your circumstances change.</p>
  `;

  await sendEmail({
    to: applicant.email,
    subject,
    html: buildEmailWrapper(body, sig),
  });
}

// ─── Referral Confirmation ────────────────────────────────────────────────────

export async function sendReferralConfirmation(
  partner: { firstName: string; email: string; businessName: string; referralId: number },
  settings?: EmailSettings
) {
  const sig = settings
    ? { name: settings.sigName, title: settings.sigTitle, company: "Spark Interactive", phone: settings.sigPhone, email: settings.sigEmail }
    : DEFAULT_SIGNATURE;

  const subject = settings?.subject || `Referral Submitted: ${partner.businessName}`;

  const body = settings?.bodyHtml
    ? settings.bodyHtml
        .replace(/\{\{firstName\}\}/g, partner.firstName)
        .replace(/\{\{businessName\}\}/g, partner.businessName)
    : `
    <h2 style="color:#f1f5f9;">Referral Received ✓</h2>
    <p>Hi ${partner.firstName},</p>
    <p>Your referral for <strong>${partner.businessName}</strong> has been submitted successfully. Our team will follow up with this lead promptly.</p>
    <p>You can track the status of all your referrals in your partner dashboard.</p>
    <p style="color:#64748b;font-size:12px;">Referral ID: #${partner.referralId}</p>
  `;

  await sendEmail({
    to: partner.email,
    subject,
    html: buildEmailWrapper(body, sig),
  });
}

// ─── Admin Referral Notification ──────────────────────────────────────────────

export async function sendAdminReferralNotification(referral: {
  id: number;
  partnerName: string;
  partnerEmail: string;
  businessName: string;
  contactName: string;
  productType: string;
}) {
  const body = `
    <h2 style="color:#f1f5f9;">New Referral Submitted</h2>
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      <tr><td style="padding:8px 0;color:#94a3b8;width:140px;">Partner</td><td style="padding:8px 0;">${referral.partnerName} (${referral.partnerEmail})</td></tr>
      <tr><td style="padding:8px 0;color:#94a3b8;">Business</td><td style="padding:8px 0;">${referral.businessName}</td></tr>
      <tr><td style="padding:8px 0;color:#94a3b8;">Contact</td><td style="padding:8px 0;">${referral.contactName}</td></tr>
      <tr><td style="padding:8px 0;color:#94a3b8;">Product Interest</td><td style="padding:8px 0;">${referral.productType.replace(/_/g, " ")}</td></tr>
    </table>
    <p style="color:#64748b;font-size:12px;margin-top:16px;">Referral ID: #${referral.id}</p>
  `;

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `New Referral from ${referral.partnerName}: ${referral.businessName}`,
    html: buildEmailWrapper(body),
  });
}

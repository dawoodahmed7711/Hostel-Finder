import nodemailer from "nodemailer";

export function createEmailTransport() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function sendVerificationEmail(email, name, token) {
  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS ||
    !process.env.EMAIL_FROM ||
    !process.env.NEXT_PUBLIC_APP_URL
  ) {
    throw new Error("Email configuration is incomplete");
  }

  const verificationUrl =
    `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
  const safeName = escapeHtml(name);

  await createEmailTransport().sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify your Hostel Finder account",
    text: `Hi ${name}, verify your account by visiting: ${verificationUrl}`,
    html: `<p>Hi ${safeName},</p><p><a href="${verificationUrl}">Verify your account</a></p><p>This link expires in 24 hours.</p>`,
  });
}
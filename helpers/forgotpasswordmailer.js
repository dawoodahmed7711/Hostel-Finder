import { createEmailTransport } from "@/helpers/mailer";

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

export async function sendPasswordResetEmail(email, name, token) {
  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS ||
    !process.env.EMAIL_FROM ||
    !process.env.NEXT_PUBLIC_APP_URL
  ) {
    throw new Error("Email configuration is incomplete");
  }

  const resetUrl =
    `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${encodeURIComponent(token)}`;

  await createEmailTransport().sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Reset your Hostel Finder password",
    text: `Hi ${name}, reset your password by visiting: ${resetUrl}`,
    html: `<p>Hi ${escapeHtml(name)},</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in one hour. If you did not request a reset, you can ignore this email.</p>`,
  });
}
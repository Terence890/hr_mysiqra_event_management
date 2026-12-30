import { randomBytes } from "crypto";

export function generateTemporaryPassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$";
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += chars[bytes[i] % chars.length];
  return out;
}

export function buildWelcomeEmail(params: {
  name: string;
  email: string;
  tempPassword: string;
  loginUrl: string;
}) {
  const { name, email, tempPassword, loginUrl } = params;
  const subject = "Your MYSIQRA HRMS account credentials";
  const text = `Hello ${name},\n\nYour MYSIQRA HRMS account has been created.\n\nLogin URL: ${loginUrl}\nEmail: ${email}\nTemporary password: ${tempPassword}\n\nPlease sign in and change your password after first login.\n\nMYSIQRA HRMS`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;max-width:560px">
      <h2 style="margin:0 0 12px;color:#1a1a1a">Welcome to MYSIQRA HRMS</h2>
      <p>Hello ${name},</p>
      <p>Your MYSIQRA HRMS account has been created by Admin/HR.</p>
      <div style="padding:16px;border:1px solid #ebd4a8;border-radius:12px;background:#fbf6e9">
        <p style="margin:0 0 8px"><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a></p>
        <p style="margin:0 0 8px"><strong>Email:</strong> ${email}</p>
        <p style="margin:0"><strong>Temporary password:</strong> ${tempPassword}</p>
      </div>
      <p style="margin-top:16px">Please sign in and change your password after first login.</p>
      <p style="color:#666;font-size:12px">MYSIQRA Event Productions · HRMS</p>
    </div>`;
  return { subject, text, html };
}

import { renderCheckoutExpiredTemplate } from '../templates/checkout-expired';
import { renderCheckoutSuccessTemplate } from '../templates/checkout-success';
import { renderPaymentFailedTemplate } from '../templates/payment-failed';

interface RenderedEmail {
  subject: string;
  html: string;
}

type TemplateRenderer = (data: Record<string, unknown>) => RenderedEmail;

const esc = (v: unknown): string =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');

const safeUrl = (v: unknown): string => {
  const s = String(v ?? '');
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:') return '#';
    if (u.hostname === 'crowai.dev' || u.hostname.endsWith('.crowai.dev'))
      return s;
    return '#';
  } catch {
    return '#';
  }
};

export const EMAIL_TEMPLATES: Record<string, TemplateRenderer> = {
  'organization-invite': data => ({
    subject: `You've been invited to join ${esc(data.organizationName)} on CROW`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Organization Invitation</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><h2 style="color:#333;margin-top:0;">You've been invited!</h2><p style="font-size:16px;color:#666;"><strong>${esc(data.inviterName)}</strong> has invited you to join <strong>${esc(data.organizationName)}</strong>.</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.inviteLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">Accept Invitation</a></div><p style="font-size:14px;color:#999;margin-top:30px;padding-top:30px;border-top:1px solid #e0e0e0;">If you didn't expect this invitation, you can safely ignore this email.</p></div></body></html>`,
  }),

  'added-to-organization': data => ({
    subject: `You've been added to ${esc(data.organizationName)} on CROW`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Added to Organization</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><h2 style="color:#333;margin-top:0;">Welcome to the team!</h2><p style="font-size:16px;color:#666;"><strong>${esc(data.inviterName)}</strong> has added you to <strong>${esc(data.organizationName)}</strong>.</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.dashboardLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">Go to Dashboard</a></div></div></body></html>`,
  }),

  welcome: data => ({
    subject: `Welcome to CROW, ${esc(data.name)}!`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Welcome to CROW</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><h2 style="color:#333;margin-top:0;">Welcome to CROW, ${esc(data.name)}!</h2><p style="font-size:16px;color:#666;">Thank you for joining CROW. We're excited to have you on board!</p><p style="font-size:16px;color:#666;">Get started by connecting your products and sources to unlock powerful insights.</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.dashboardLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">Go to Dashboard</a></div></div></body></html>`,
  }),

  'password-reset': data => ({
    subject: 'Reset your CROW password',
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Password Reset</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><h2 style="color:#333;margin-top:0;">Reset your password</h2><p style="font-size:16px;color:#666;">Click the button below to reset your password. This link expires in 1 hour.</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.resetLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">Reset Password</a></div><p style="font-size:14px;color:#999;margin-top:30px;padding-top:30px;border-top:1px solid #e0e0e0;">If you didn't request a password reset, you can safely ignore this email.</p></div></body></html>`,
  }),

  invite: data => ({
    subject: `You've been invited to join ${esc(data.orgName)} on CROW`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invitation</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><p style="font-size:16px;color:#666;">You've been invited to join <strong>${esc(data.orgName)}</strong> on CROW.</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.inviteLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">Accept Invitation</a></div></div></body></html>`,
  }),

  'pattern-alert': data => ({
    subject: `New behavioral pattern detected: ${esc(data.patternTitle)}`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Pattern Alert</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><h2 style="color:#333;margin-top:0;">New Pattern Detected</h2><p style="font-size:16px;color:#666;">New behavioral pattern detected: <strong>${esc(data.patternTitle)}</strong></p><p style="font-size:16px;color:#666;">${esc(data.description)}</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.dashboardLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">View Pattern</a></div></div></body></html>`,
  }),

  'billing-confirmation': data => ({
    subject: `Your ${esc(data.planName)} subscription is active`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Billing Confirmation</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;"><div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;border-radius:10px 10px 0 0;"><h1 style="color:white;margin:0;font-size:28px;">CROW</h1></div><div style="background:#ffffff;padding:40px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 10px 10px;"><h2 style="color:#333;margin-top:0;">Subscription Confirmed</h2><p style="font-size:16px;color:#666;">Your <strong>${esc(data.planName)}</strong> subscription is now active.</p><div style="text-align:center;margin:30px 0;"><a href="${safeUrl(data.dashboardLink)}" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 30px;text-decoration:none;border-radius:6px;display:inline-block;font-weight:600;">Go to Dashboard</a></div></div></body></html>`,
  }),

  'checkout-success': renderCheckoutSuccessTemplate,

  'checkout-expired': renderCheckoutExpiredTemplate,

  'payment-failed': renderPaymentFailedTemplate,
};

export const AVAILABLE_TEMPLATES = [
  {
    id: 'welcome',
    name: 'Welcome',
    description: 'Sent to new users upon registration',
  },
  {
    id: 'invite',
    name: 'Invitation',
    description: 'Organization membership invitation',
  },
  {
    id: 'organization-invite',
    name: 'Organization Invite',
    description: 'Detailed organization invitation with role',
  },
  {
    id: 'added-to-organization',
    name: 'Added to Organization',
    description: 'Notification when user is added to an organization',
  },
  {
    id: 'password-reset',
    name: 'Password Reset',
    description: 'Password reset request email',
  },
  {
    id: 'pattern-alert',
    name: 'Pattern Alert',
    description: 'Behavioral pattern detection notification',
  },
  {
    id: 'billing-confirmation',
    name: 'Billing Confirmation',
    description: 'Subscription activation confirmation',
  },
  {
    id: 'checkout-success',
    name: 'Checkout Success',
    description: 'Successful payment and subscription activation',
  },
  {
    id: 'checkout-expired',
    name: 'Checkout Expired',
    description: 'Expired checkout session notification',
  },
  {
    id: 'payment-failed',
    name: 'Payment Failed',
    description: 'Failed payment notification',
  },
];

export const renderEmailTemplate = (
  templateId: string,
  data: Record<string, unknown>
): RenderedEmail | null => {
  const renderer = EMAIL_TEMPLATES[templateId];
  if (!renderer) return null;
  return renderer(data);
};

export const validateEmailPayload = (
  to: string,
  template: string,
  data: Record<string, unknown>
): string | null => {
  if (!to || !/^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/.test(to)) {
    return 'Invalid email address';
  }
  if (!template || typeof template !== 'string') {
    return 'Template is required';
  }
  if (!EMAIL_TEMPLATES[template]) {
    return `Unknown template: ${template}`;
  }
  if (!data || typeof data !== 'object') {
    return 'Data must be an object';
  }
  return null;
};

export const sendResendEmail = async (
  apiKey: string,
  from: string,
  to: string,
  subject: string,
  html: string
): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, html }),
    });

    const result = (await response.json()) as {
      id?: string;
      message?: string;
      name?: string;
    };

    if (!response.ok) {
      return { success: false, error: result.message ?? 'Resend API error' };
    }

    return { success: true, messageId: result.id };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

export const sendEmail = async (
  resendApiKey: string,
  to: string,
  templateId: string,
  data: Record<string, unknown>,
  fromEmail: string,
  fromName: string
): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  const rendered = renderEmailTemplate(templateId, data);

  if (!rendered) {
    return { success: false, error: `Unknown template: ${templateId}` };
  }

  return sendResendEmail(
    resendApiKey,
    `${fromName} <${fromEmail}>`,
    to,
    rendered.subject,
    rendered.html
  );
};

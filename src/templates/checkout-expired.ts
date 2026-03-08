interface CheckoutExpiredTemplateData {
  organizationName: string;
  retryUrl: string;
}

const escapeHtmlCharacters = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');

const buildSafeUrlForEmailHref = (value: unknown): string => {
  const raw = String(value ?? '');
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return '#';
    if (
      parsed.hostname === 'crowai.dev' ||
      parsed.hostname.endsWith('.crowai.dev')
    )
      return raw;
    return '#';
  } catch {
    return '#';
  }
};

const buildCheckoutExpiredEmailHtml = (
  data: CheckoutExpiredTemplateData
): string => {
  const orgName = escapeHtmlCharacters(data.organizationName);
  const retryHref = buildSafeUrlForEmailHref(data.retryUrl);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Checkout Expired</title></head><body style="margin:0;padding:0;background-color:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;"><div style="max-width:520px;margin:0 auto;padding:40px 20px;"><div style="padding-bottom:32px;"><img src="https://crowai.dev/favicon.webp" alt="CROW" width="40" height="40" /></div><div style="background:linear-gradient(135deg,rgba(139,92,246,0.1) 0%,rgba(59,130,246,0.1) 100%);border:1px solid rgba(139,92,246,0.2);border-radius:16px;padding:32px;"><h1 style="margin:0 0 16px;font-size:24px;font-weight:600;color:#ffffff;">Checkout Session Expired</h1><p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#a1a1aa;">Hi <strong style="color:#ffffff;">${orgName}</strong>, your checkout session has expired. This happens automatically after 24 hours of inactivity.</p><p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#a1a1aa;">You can easily start a new checkout session and complete your subscription.</p><a href="${retryHref}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%);background-color:#8b5cf6;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:500;font-size:14px;">Complete Your Subscription</a><p style="margin:24px 0 0;font-size:13px;color:#71717a;">If you have any questions or need assistance, please contact our support team.</p></div><div style="padding-top:32px;text-align:center;"><p style="margin:0;font-size:12px;color:#52525b;">CROW. All rights reserved.</p></div></div></body></html>`;
};

export const renderCheckoutExpiredTemplate = (
  data: Record<string, unknown>
): { subject: string; html: string } => ({
  subject: 'Your CROW checkout session has expired',
  html: buildCheckoutExpiredEmailHtml({
    organizationName: String(data.organizationName ?? 'Your Organization'),
    retryUrl: String(data.retryUrl ?? ''),
  }),
});

interface PaymentFailedTemplateData {
  organizationName: string;
  errorMessage?: string;
  updatePaymentUrl: string;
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

const buildErrorDetailSection = (errorMessage?: string): string => {
  if (!errorMessage) return '';
  const escaped = escapeHtmlCharacters(errorMessage);
  return `<div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:16px;margin:0 0 24px;"><p style="margin:0;font-size:14px;color:#fca5a5;"><strong style="color:#ef4444;">Error:</strong> ${escaped}</p></div>`;
};

const buildPaymentFailedEmailHtml = (
  data: PaymentFailedTemplateData
): string => {
  const orgName = escapeHtmlCharacters(data.organizationName);
  const updateHref = buildSafeUrlForEmailHref(data.updatePaymentUrl);
  const errorSection = buildErrorDetailSection(data.errorMessage);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Payment Failed</title></head><body style="margin:0;padding:0;background-color:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;"><div style="max-width:520px;margin:0 auto;padding:40px 20px;"><div style="padding-bottom:32px;"><img src="https://crowai.dev/favicon.webp" alt="CROW" width="40" height="40" /></div><div style="background:linear-gradient(135deg,rgba(239,68,68,0.1) 0%,rgba(185,28,28,0.1) 100%);border:1px solid rgba(239,68,68,0.2);border-radius:16px;padding:32px;"><h1 style="margin:0 0 16px;font-size:24px;font-weight:600;color:#ef4444;">Payment Failed</h1><p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#a1a1aa;">Hi <strong style="color:#ffffff;">${orgName}</strong>, we were unable to process your payment. Please update your payment method to continue using CROW.</p>${errorSection}<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#71717a;">Common reasons for payment failures:</p><ul style="margin:0 0 24px;padding-left:20px;"><li style="font-size:14px;color:#a1a1aa;margin-bottom:4px;">Insufficient funds</li><li style="font-size:14px;color:#a1a1aa;margin-bottom:4px;">Expired card</li><li style="font-size:14px;color:#a1a1aa;margin-bottom:4px;">Incorrect card details</li><li style="font-size:14px;color:#a1a1aa;margin-bottom:4px;">Card issuer declined the transaction</li></ul><a href="${updateHref}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%);background-color:#8b5cf6;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:500;font-size:14px;">Update Payment Method</a><p style="margin:24px 0 0;font-size:13px;color:#71717a;">If you continue to experience issues, please contact your bank or our support team.</p></div><div style="padding-top:32px;text-align:center;"><p style="margin:0;font-size:12px;color:#52525b;">CROW. All rights reserved.</p></div></div></body></html>`;
};

export const renderPaymentFailedTemplate = (
  data: Record<string, unknown>
): { subject: string; html: string } => ({
  subject: 'Payment Failed - Action Required',
  html: buildPaymentFailedEmailHtml({
    organizationName: String(data.organizationName ?? 'Your Organization'),
    errorMessage: data.errorMessage ? String(data.errorMessage) : undefined,
    updatePaymentUrl: String(data.updatePaymentUrl ?? ''),
  }),
});

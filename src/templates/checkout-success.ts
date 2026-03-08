interface CheckoutSuccessTemplateData {
  organizationName: string;
  planName?: string;
  modules: string[];
  billingPeriod?: string;
  dashboardUrl: string;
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

const formatBillingPeriodLabel = (period: string): string =>
  period === 'annual' ? 'Annual' : 'Monthly';

const formatSelectedModulesList = (modules: string[]): string =>
  modules.length > 0
    ? modules.map(m => escapeHtmlCharacters(m)).join(', ')
    : 'None selected';

const buildCheckoutSuccessEmailHtml = (
  data: CheckoutSuccessTemplateData
): string => {
  const orgName = escapeHtmlCharacters(data.organizationName);
  const planLabel = data.planName
    ? escapeHtmlCharacters(data.planName)
    : 'CROW';
  const modulesLabel = formatSelectedModulesList(data.modules);
  const periodLabel = formatBillingPeriodLabel(data.billingPeriod ?? 'monthly');
  const dashboardHref = buildSafeUrlForEmailHref(data.dashboardUrl);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Payment Successful</title></head><body style="margin:0;padding:0;background-color:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;"><div style="max-width:520px;margin:0 auto;padding:40px 20px;"><div style="padding-bottom:32px;"><img src="https://crowai.dev/favicon.webp" alt="CROW" width="40" height="40" /></div><div style="background:linear-gradient(135deg,rgba(139,92,246,0.1) 0%,rgba(59,130,246,0.1) 100%);border:1px solid rgba(139,92,246,0.2);border-radius:16px;padding:32px;"><h1 style="margin:0 0 16px;font-size:24px;font-weight:600;color:#ffffff;">Payment Successful</h1><p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#a1a1aa;">Welcome to <strong style="color:#ffffff;">${planLabel}</strong>, <strong style="color:#ffffff;">${orgName}</strong>! Your subscription is now active.</p><div style="background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.15);border-radius:10px;padding:20px;margin:0 0 24px;"><p style="margin:0 0 8px;font-size:14px;color:#a1a1aa;"><strong style="color:#ffffff;">Modules:</strong> ${modulesLabel}</p><p style="margin:0;font-size:14px;color:#a1a1aa;"><strong style="color:#ffffff;">Billing:</strong> ${periodLabel}</p></div><a href="${dashboardHref}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%);background-color:#8b5cf6;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:500;font-size:14px;">Go to Dashboard</a><p style="margin:24px 0 0;font-size:13px;color:#71717a;">If you have any questions, please reach out to our support team.</p></div><div style="padding-top:32px;text-align:center;"><p style="margin:0;font-size:12px;color:#52525b;">CROW. All rights reserved.</p></div></div></body></html>`;
};

export const renderCheckoutSuccessTemplate = (
  data: Record<string, unknown>
): { subject: string; html: string } => ({
  subject: 'Payment Successful - CROW Subscription Active',
  html: buildCheckoutSuccessEmailHtml({
    organizationName: String(data.organizationName ?? 'Your Organization'),
    planName: data.planName ? String(data.planName) : undefined,
    modules: Array.isArray(data.modules) ? data.modules.map(String) : [],
    billingPeriod: data.billingPeriod ? String(data.billingPeriod) : 'monthly',
    dashboardUrl: String(data.dashboardUrl ?? ''),
  }),
});

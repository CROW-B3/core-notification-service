import type { RouteHandler } from '@hono/zod-openapi';
import type { SendEmailRoute } from '../routes';
import type { Environment, NotificationCategory } from '../types';
import {
  AVAILABLE_TEMPLATES,
  renderEmailTemplate,
  sendResendEmail,
  validateEmailPayload,
} from '../services/email';
import {
  resolveCategory,
  shouldSendNotification,
} from '../services/preferences';

type SendEmailHandler = RouteHandler<
  typeof SendEmailRoute,
  { Bindings: Environment }
>;

export const checkPreferencesAndSkip = async (
  env: Environment,
  recipientUserId: string | undefined,
  category: NotificationCategory | undefined,
  template: string | undefined
): Promise<{ skip: boolean; reason?: string }> => {
  const resolved = resolveCategory(category, template);
  if (!resolved || !recipientUserId) return { skip: false };
  if (!env.USER_SERVICE_URL || !env.INTERNAL_GATEWAY_KEY)
    return { skip: false };

  const result = await shouldSendNotification(
    env.USER_SERVICE_URL,
    env.INTERNAL_GATEWAY_KEY,
    recipientUserId,
    resolved
  );

  return result.allowed
    ? { skip: false }
    : { skip: true, reason: result.reason };
};

export const handleSendEmail: SendEmailHandler = async c => {
  const body = c.req.valid('json');
  const { to, template, data, subject, category, recipientUserId } = body;

  const validationError = validateEmailPayload(
    to,
    template,
    data as Record<string, unknown>
  );

  if (validationError) {
    return c.json({ error: validationError }, 400);
  }

  const prefCheck = await checkPreferencesAndSkip(
    c.env,
    recipientUserId,
    category,
    template
  );

  if (prefCheck.skip) {
    return c.json(
      { success: true, skipped: true, reason: prefCheck.reason },
      200
    );
  }

  const rendered = renderEmailTemplate(
    template,
    data as Record<string, unknown>
  );

  if (!rendered) {
    return c.json({ error: `Unknown template: ${template}` }, 400);
  }

  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: 'Email service not configured' }, 503);
  }

  const result = await sendResendEmail(
    c.env.RESEND_API_KEY,
    `${c.env.FROM_NAME} <${c.env.FROM_EMAIL}>`,
    to,
    subject ?? rendered.subject,
    rendered.html
  );

  if (!result.success) {
    return c.json({ error: result.error ?? 'Failed to send email' }, 500);
  }

  return c.json({ success: true, messageId: result.messageId }, 200);
};

export const fetchAvailableTemplates = () => AVAILABLE_TEMPLATES;

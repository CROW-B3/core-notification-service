import type { RouteHandler } from '@hono/zod-openapi';
import type { SendEmailRoute } from '../routes';
import type { Environment } from '../types';
import {
  AVAILABLE_TEMPLATES,
  renderEmailTemplate,
  sendResendEmail,
  validateEmailPayload,
} from '../services/email';

type SendEmailHandler = RouteHandler<
  typeof SendEmailRoute,
  { Bindings: Environment }
>;

export const handleSendEmail: SendEmailHandler = async c => {
  const body = c.req.valid('json');
  const { to, template, data, subject } = body;

  const validationError = validateEmailPayload(
    to,
    template,
    data as Record<string, unknown>
  );

  if (validationError) {
    return c.json({ error: validationError }, 400);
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

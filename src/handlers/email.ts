import type { RouteHandler } from '@hono/zod-openapi';
import type { SendEmailRoute } from '../routes';
import { EmailTemplate, sendEmail } from '../services/email';

const templateStringToEnum: Record<string, EmailTemplate> = {
  'organization-invite': EmailTemplate.OrganizationInvite,
  'welcome': EmailTemplate.Welcome,
  'password-reset': EmailTemplate.PasswordReset,
};

export const handleSendEmail: RouteHandler<typeof SendEmailRoute> = async c => {
  const body = c.req.valid('json');

  const result = await sendEmail(c.env, {
    to: body.to,
    template: templateStringToEnum[body.template],
    data: body.data as Record<string, unknown>,
  });

  if (!result.success) {
    return c.json({ error: result.error || 'Failed to send email' }, 500);
  }

  return c.json({ success: true, messageId: result.messageId });
};

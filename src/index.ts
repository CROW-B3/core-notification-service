import type { Environment } from './types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { poweredBy } from 'hono/powered-by';
import { HelloWorldRoute } from './routes';
import { SendEmailRoute } from './routes/email';
import { sendEmail } from './services/email';

const app = new OpenAPIHono<{ Bindings: Environment }>();

app.use(poweredBy());
app.use(logger());
app.use(
  '/*',
  cors({
    origin: [
      'http://localhost:3001',
      'http://localhost:8000',
      'https://auth.crowai.dev',
      'https://api.crowai.dev',
    ],
    credentials: true,
  })
);

const TEMPLATE_MAP: Record<string, EmailTemplate> = {
  'organization-invite': EmailTemplate.OrganizationInvite,
  welcome: EmailTemplate.Welcome,
  'password-reset': EmailTemplate.PasswordReset,
};

const isValidEmailFormat = (email: string): boolean => {
  return /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/.test(email);
};

const isValidTemplateType = (
  template: string
): template is keyof typeof TEMPLATE_MAP => {
  return template in TEMPLATE_MAP;
};

interface EmailRequestBody {
  to: string;
  template: string;
  data: Record<string, unknown>;
}

interface ValidationError {
  error: string;
  details: string;
}

const parseRequestBody = async (
  request: Request
): Promise<EmailRequestBody | ValidationError> => {
  try {
    return await request.json();
  } catch (error) {
    return {
      error: 'Invalid JSON',
      details: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

const validateEmailRequest = (body: unknown): ValidationError | null => {
  const requestBody = body as EmailRequestBody;

  if (
    !requestBody.to ||
    typeof requestBody.to !== 'string' ||
    !isValidEmailFormat(requestBody.to)
  ) {
    return { error: 'Invalid request body', details: 'Invalid email address' };
  }

  if (
    !requestBody.template ||
    typeof requestBody.template !== 'string' ||
    !isValidTemplateType(requestBody.template)
  ) {
    return {
      error: 'Invalid request body',
      details:
        'Invalid template (must be organization-invite, welcome, or password-reset)',
    };
  }

  if (!requestBody.data || typeof requestBody.data !== 'object') {
    return { error: 'Invalid request body', details: 'Invalid data object' };
  }

  return null;
};

app.get('/', c => {
  return c.json({ text: 'Hello from Notification Service!' });
});

app.openapi(SendEmailRoute, async c => {
  const body = c.req.valid('json');
  const { to, template, data } = body;

  const result = await sendEmail(
    c.env.RESEND_API_KEY,
    to,
    template,
    data,
    c.env.FROM_EMAIL,
    c.env.FROM_NAME
  );

  if (!result.success) {
    return c.json(
      {
        success: false,
        error: result.error || 'Failed to send email',
      },
      500
    );
  }

  return c.json({
    success: true,
    message: 'Email sent successfully',
  });
});

  if ('error' in bodyOrError) {
    return c.json(bodyOrError, 400);
  }

  const validationError = validateEmailRequest(bodyOrError);
  if (validationError) {
    return c.json(validationError, 400);
  }

  const body = bodyOrError as EmailRequestBody;
  const result = await sendEmail(c.env, {
    to: body.to,
    template: TEMPLATE_MAP[body.template],
    data: body.data,
  });

  if (!result.success) {
    return c.json(
      { success: false, error: result.error || 'Failed to send email' },
      500
    );
  }

  return c.json({ success: true, messageId: result.messageId });
});

export default app;

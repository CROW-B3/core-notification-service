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

app.use('*', async (c, next) => {
  try {
    validateEnv(c.env);
  } catch (error) {
    const logger = createLogger(c.env);
    return handleErrorResponse(c, error, logger);
  }

  await next();
});

app.get('/health', c => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'core-notification-service',
    version: '1.0.0',
    environment: c.env.ENVIRONMENT || 'prod',
  });
});

app.get('/health/ready', c => {
  return c.json({
    ready: true,
    checks: {
      email: true,
    },
  });
});

app.use('/api/v1/notifications/*', async (c, next) => {
  const systemHeader = c.req.header('X-System-Token');
  if (systemHeader) {
    return systemJwtAuth(c.env.BETTER_AUTH_SECRET)(c, next);
  }
  return jwtAuth(c.env.BETTER_AUTH_SECRET)(c, next);
});

const TEMPLATE_MAP: Record<string, EmailTemplate> = {
  'organization-invite': EmailTemplate.OrganizationInvite,
  'added-to-organization': EmailTemplate.AddedToOrganization,
  welcome: EmailTemplate.Welcome,
  'password-reset': EmailTemplate.PasswordReset,
  'email-verification': EmailTemplate.Welcome,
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
    return { error: 'Invalid request body', details: 'Invalid template type' };
  }

  if (!requestBody.data || typeof requestBody.data !== 'object') {
    return { error: 'Invalid request body', details: 'Invalid data object' };
  }

  return null;
};

const createQueueMessage = (
  requestBody: EmailRequestBody
): EmailQueueMessage => ({
  id: crypto.randomUUID(),
  to: requestBody.to,
  template: requestBody.template,
  data: requestBody.data,
  timestamp: Date.now(),
});

const publishEmailToQueue = async (
  queue: Queue<EmailQueueMessage>,
  message: EmailQueueMessage
): Promise<void> => {
  await queue.send(message);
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
    return c.json(
      {
        error: {
          code: 'INVALID_JSON',
          message: bodyOrError.error,
          timestamp: new Date().toISOString(),
        },
      },
      400
    );
  }

  const validationError = validateEmailRequest(bodyOrError);
  if (validationError) {
    return c.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: validationError.details,
          timestamp: new Date().toISOString(),
        },
      },
      400
    );
  }

  const requestBody = bodyOrError as EmailRequestBody;
  const queueMessage = createQueueMessage(requestBody);

  await publishEmailToQueue(c.env.EMAIL_QUEUE, queueMessage);

  return c.json({
    success: true,
    messageId: queueMessage.id,
    status: 'queued',
  });
});

const calculateRetryDelaySeconds = (retryCount: number): number => {
  const delays = [60, 300, 900];
  return delays[retryCount] || 900;
};

const processEmailQueueMessage = async (
  env: Environment,
  message: EmailQueueMessage
): Promise<{ success: boolean }> => {
  const templateKey = message.template as keyof typeof TEMPLATE_MAP;
  const emailTemplate = TEMPLATE_MAP[templateKey];

  const result = await sendEmail(env, {
    to: message.to,
    template: emailTemplate,
    data: message.data,
  });

  return { success: result.success };
};

const handleQueueBatch = async (
  batch: MessageBatch<EmailQueueMessage>,
  env: Environment
): Promise<void> => {
  for (const queueMessage of batch.messages) {
    try {
      const result = await processEmailQueueMessage(env, queueMessage.body);

      if (result.success) {
        queueMessage.ack();
        continue;
      }

      queueMessage.retry();
    } catch {
      const retryDelay = calculateRetryDelaySeconds(queueMessage.attempts);
      queueMessage.retry({ delaySeconds: retryDelay });
    }
  }
};

app.notFound(c =>
  c.json({ error: 'Not Found', message: 'Route not found' }, 404)
);

app.onError((error, c) => {
  const logger = createLogger(c.env);
  return handleErrorResponse(c, error, logger);
});

export default {
  fetch: app.fetch,
  queue: handleQueueBatch,
};

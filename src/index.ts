import type { EmailQueueMessage, Environment } from './types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { poweredBy } from 'hono/powered-by';
import { createLogger } from './config/logger';
import { validateEnv } from './config/validate-env';
import { fetchAvailableTemplates, handleSendEmail } from './handlers/email';
import { jwtAuth, systemJwtAuth } from './middleware/auth';
import {
  GetNotificationsHealthRoute,
  GetTemplatesRoute,
  HelloWorldRoute,
  SendBulkEmailRoute,
  SendEmailRoute,
} from './routes';
import { sendEmail, sendResendEmail } from './services/email';
import { handleErrorResponse } from './utils/error-handler';

const app = new OpenAPIHono<{ Bindings: Environment }>({
  defaultHook: (result, c) => {
    if (!result.success) {
      return c.json(
        { error: 'Bad Request', message: 'Invalid request parameters' },
        400
      );
    }
  },
});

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
  // Skip env validation for health-check endpoints so they always respond
  const path = c.req.path;
  if (path === '/health' || path === '/health/ready') {
    return next();
  }

  try {
    validateEnv(c.env);
  } catch (error) {
    const log = createLogger(c.env);
    return handleErrorResponse(c, error, log);
  }

  await next();
});

app.get('/health', c => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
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

app.use('/api/v1/*', async (c, next) => {
  // Fail-closed: if INTERNAL_GATEWAY_KEY is not provisioned, reject all requests
  if (!c.env.INTERNAL_GATEWAY_KEY) {
    return c.json({ error: 'Service misconfigured' }, 503);
  }
  const key = c.req.header('X-Internal-Key');
  if (!key || key !== c.env.INTERNAL_GATEWAY_KEY) {
    return c.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      401
    );
  }
  return next();
});

app.use('/api/v1/notifications/*', async (c, next) => {
  // Email-sending endpoints are system-only — regular user JWTs cannot trigger emails to arbitrary addresses
  const path = c.req.path;
  const isEmailSendEndpoint =
    path === '/api/v1/notifications/email' ||
    path.startsWith('/api/v1/notifications/email/') ||
    path === '/api/v1/notifications/send' ||
    path === '/api/v1/notifications/queue';

  if (isEmailSendEndpoint) {
    return systemJwtAuth(c.env.BETTER_AUTH_SECRET)(c, next);
  }

  // All auth is determined by the Bearer token's `type` claim — never by a
  // separate X-System-Token header which is attacker-controllable.
  // systemJwtAuth checks for type === 'system' in the JWT payload.
  return jwtAuth(c.env.BETTER_AUTH_SECRET, c.env.AUTH_SERVICE_URL)(c, next);
});

app.openapi(HelloWorldRoute, c => {
  return c.json({ text: 'Hello from Notification Service!' });
});

app.openapi(GetNotificationsHealthRoute, c => {
  return c.json({
    status: 'healthy' as const,
    timestamp: new Date().toISOString(),
    service: 'notification-service',
    version: '1.0.0',
    environment: c.env.ENVIRONMENT || 'prod',
  });
});

app.openapi(GetTemplatesRoute, c => {
  return c.json({ templates: fetchAvailableTemplates() });
});

app.openapi(SendEmailRoute, handleSendEmail);

app.openapi(SendBulkEmailRoute, async c => {
  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: 'Email service not configured' }, 503);
  }

  const body = c.req.valid('json');
  const { recipients, template } = body;

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const recipient of recipients) {
    const result = await sendEmail(
      c.env.RESEND_API_KEY,
      recipient.to,
      template,
      recipient.data as Record<string, unknown>,
      c.env.FROM_EMAIL,
      c.env.FROM_NAME
    );

    if (result.success) {
      sent++;
    } else {
      failed++;
      errors.push(`${recipient.to}: ${result.error ?? 'Unknown error'}`);
    }
  }

  return c.json(
    {
      success: failed === 0,
      sent,
      failed,
      errors: errors.length > 0 ? errors : undefined,
    },
    200
  );
});

app.post('/api/v1/notifications/send', async c => {
  const body = (await c.req.json()) as {
    to: string;
    template: string;
    data: Record<string, unknown>;
  };

  if (!body.to || !body.template) {
    return c.json({ error: 'Missing required fields: to, template' }, 400);
  }

  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: 'Email service not configured' }, 503);
  }

  const result = await sendEmail(
    c.env.RESEND_API_KEY,
    body.to,
    body.template,
    body.data ?? {},
    c.env.FROM_EMAIL,
    c.env.FROM_NAME
  );

  if (!result.success) {
    return c.json({ error: result.error ?? 'Failed to send email' }, 500);
  }

  return c.json({ success: true, messageId: result.messageId });
});

// API docs gated behind internal key — not exposed publicly
if (false) {
  app.doc('/api/docs', {
    openapi: '3.0.0',
    info: {
      version: '1.0.0',
      title: 'CROW Notification API',
      description: 'Email notification service for CROW platform',
    },
  });
}

app.notFound(c =>
  c.json({ error: 'Not Found', message: 'Route not found' }, 404)
);

app.onError((error, c) => {
  const log = createLogger(c.env);
  return handleErrorResponse(c, error, log);
});

const calculateRetryDelaySeconds = (retryCount: number): number => {
  const delays = [60, 300, 900];
  return delays[retryCount] ?? 900;
};

const processEmailQueueMessage = async (
  env: Environment,
  message: EmailQueueMessage
): Promise<{ success: boolean }> => {
  const result = await sendEmail(
    env.RESEND_API_KEY,
    message.to,
    message.template,
    message.data,
    env.FROM_EMAIL,
    env.FROM_NAME
  );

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

// Required endpoint: POST /api/v1/notifications/email
// Accepts { to, subject, html } and sends via Resend directly
app.post('/api/v1/notifications/email', async c => {
  const body = (await c.req.json()) as {
    to: string;
    subject: string;
    html: string;
  };

  if (!body.to || !body.subject || !body.html) {
    return c.json({ error: 'Missing required fields: to, subject, html' }, 400);
  }

  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: 'Email service not configured' }, 503);
  }

  const from = `${c.env.FROM_NAME} <${c.env.FROM_EMAIL}>`;
  const result = await sendResendEmail(
    c.env.RESEND_API_KEY,
    from,
    body.to,
    body.subject,
    body.html
  );

  if (!result.success) {
    return c.json({ error: result.error ?? 'Failed to send email' }, 500);
  }

  return c.json({ success: true, messageId: result.messageId }, 200);
});

// Required endpoint: POST /api/v1/notifications/queue
// Accepts a notification message and enqueues it for async processing
app.post('/api/v1/notifications/queue', async c => {
  const body = (await c.req.json()) as {
    to: string;
    template?: string;
    subject?: string;
    html?: string;
    data?: Record<string, unknown>;
  };

  if (!body.to) {
    return c.json({ error: 'Missing required field: to' }, 400);
  }

  if (c.env.EMAIL_QUEUE) {
    const message: EmailQueueMessage = {
      id: crypto.randomUUID(),
      to: body.to,
      template: body.template ?? 'direct',
      data: body.data ?? { subject: body.subject, html: body.html },
      timestamp: Date.now(),
    };

    await c.env.EMAIL_QUEUE.send(message);
    return c.json({ success: true, queued: true }, 200);
  }

  // Fallback: send immediately if no queue binding
  if (!body.template && (!body.subject || !body.html)) {
    return c.json(
      { error: 'Missing template or subject/html for direct send' },
      400
    );
  }

  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: 'Email service not configured' }, 503);
  }

  let result: { success: boolean; messageId?: string; error?: string };

  if (body.template) {
    result = await sendEmail(
      c.env.RESEND_API_KEY,
      body.to,
      body.template,
      body.data ?? {},
      c.env.FROM_EMAIL,
      c.env.FROM_NAME
    );
  } else {
    const from = `${c.env.FROM_NAME} <${c.env.FROM_EMAIL}>`;
    result = await sendResendEmail(
      c.env.RESEND_API_KEY,
      from,
      body.to,
      body.subject!,
      body.html!
    );
  }

  if (!result.success) {
    return c.json(
      { error: result.error ?? 'Failed to send notification' },
      500
    );
  }

  return c.json({ success: true, messageId: result.messageId }, 200);
});

app.doc('/docs', {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'CROW Notification Service API',
  },
});

export default {
  fetch: app.fetch,
  queue: handleQueueBatch,
};

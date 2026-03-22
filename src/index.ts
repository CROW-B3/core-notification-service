import type {
  EmailQueueMessage,
  Environment,
  NotificationCategory,
} from './types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { poweredBy } from 'hono/powered-by';
import { createLogger } from './config/logger';
import { validateEnv } from './config/validate-env';
import {
  checkPreferencesAndSkip,
  fetchAvailableTemplates,
  handleSendEmail,
} from './handlers/email';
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
  // Allow through if X-Internal-Key matches
  const key = c.req.header('X-Internal-Key');
  if (key && c.env.INTERNAL_GATEWAY_KEY && key === c.env.INTERNAL_GATEWAY_KEY) {
    c.set('isSystem', true);
    return next();
  }

  // Allow through if Authorization Bearer token is present (JWT auth handled downstream)
  const authHeader = c.req.header('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return next();
  }

  return c.json(
    { error: 'Unauthorized', message: 'Authentication required' },
    401
  );
});

app.use('/api/v1/notifications/*', async (c, next) => {
  const path = c.req.path;
  const isEmailSendEndpoint =
    path === '/api/v1/notifications/email' ||
    path.startsWith('/api/v1/notifications/email/') ||
    path === '/api/v1/notifications/send' ||
    path === '/api/v1/notifications/queue';

  if (isEmailSendEndpoint) {
    // Internal callers authenticated via X-Internal-Key are trusted
    const internalKey = c.req.header('X-Internal-Key');
    if (internalKey && internalKey === c.env.INTERNAL_GATEWAY_KEY) {
      c.set('isSystem', true);
      return next();
    }
    return systemJwtAuth(c.env.BETTER_AUTH_SECRET)(c, next);
  }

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
  const { recipients, template, category } = body;

  let sent = 0;
  let failed = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const recipient of recipients) {
    const prefCheck = await checkPreferencesAndSkip(
      c.env,
      recipient.recipientUserId,
      category,
      template
    );

    if (prefCheck.skip) {
      skipped++;
      continue;
    }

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
      skipped,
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
    category?: NotificationCategory;
    recipientUserId?: string;
  };

  if (!body.to || !body.template) {
    return c.json({ error: 'Missing required fields: to, template' }, 400);
  }

  const prefCheck = await checkPreferencesAndSkip(
    c.env,
    body.recipientUserId,
    body.category,
    body.template
  );

  if (prefCheck.skip) {
    return c.json({ success: true, skipped: true, reason: prefCheck.reason });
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

app.post('/api/v1/notifications/email', async c => {
  const body = (await c.req.json()) as {
    to: string;
    subject: string;
    html: string;
    category?: NotificationCategory;
    recipientUserId?: string;
  };

  if (!body.to || !body.subject || !body.html) {
    return c.json({ error: 'Missing required fields: to, subject, html' }, 400);
  }

  const prefCheck = await checkPreferencesAndSkip(
    c.env,
    body.recipientUserId,
    body.category,
    undefined
  );

  if (prefCheck.skip) {
    return c.json(
      { success: true, skipped: true, reason: prefCheck.reason },
      200
    );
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

app.post('/api/v1/notifications/queue', async c => {
  const body = (await c.req.json()) as {
    to: string;
    template?: string;
    subject?: string;
    html?: string;
    data?: Record<string, unknown>;
    category?: NotificationCategory;
    recipientUserId?: string;
  };

  if (!body.to) {
    return c.json({ error: 'Missing required field: to' }, 400);
  }

  const prefCheck = await checkPreferencesAndSkip(
    c.env,
    body.recipientUserId,
    body.category,
    body.template
  );

  if (prefCheck.skip) {
    return c.json(
      { success: true, skipped: true, reason: prefCheck.reason },
      200
    );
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

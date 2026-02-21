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

app.openapi(HelloWorldRoute, c => {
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

app.doc('/docs', {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'CROW Notification Service API',
  },
});

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<any>, env: Environment): Promise<void> {
    for (const message of batch.messages) {
      try {
        const { to, template, data } = message.body;
        await sendEmail(
          env.RESEND_API_KEY,
          to,
          template,
          data,
          env.FROM_EMAIL,
          env.FROM_NAME
        );
      } catch (error) {
        console.error('Failed to process queue message:', error);
        message.retry();
      }
    }
  },
};

import { createRoute } from '@hono/zod-openapi';
import { z } from 'zod';
import { SendEmailSchema } from '../types';

const EmailResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  error: z.string().optional(),
});

export const SendEmailRoute = createRoute({
  method: 'post',
  path: '/api/v1/notifications/email',
  request: {
    body: {
      content: {
        'application/json': {
          schema: SendEmailSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: EmailResponseSchema,
        },
      },
      description: 'Email sent successfully',
    },
    500: {
      content: {
        'application/json': {
          schema: EmailResponseSchema,
        },
      },
      description: 'Failed to send email',
    },
  },
});

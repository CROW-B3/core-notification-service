import { createRoute } from '@hono/zod-openapi';
import {
  ErrorSchema,
  HelloWorldSchema,
  SendEmailRequestSchema,
  SendEmailResponseSchema,
} from './schemas';

export const HelloWorldRoute = createRoute({
  method: 'get',
  path: '/',
  responses: {
    200: {
      content: { 'application/json': { schema: HelloWorldSchema } },
      description: 'Hello World',
    },
  },
});

export const SendEmailRoute = createRoute({
  method: 'post',
  path: '/api/v1/notifications/email',
  request: {
    body: {
      content: {
        'application/json': { schema: SendEmailRequestSchema },
      },
    },
  },
  responses: {
    200: {
      content: { 'application/json': { schema: SendEmailResponseSchema } },
      description: 'Email sent',
    },
    400: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'Bad request',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'Server error',
    },
  },
});

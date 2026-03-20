import { createRoute } from '@hono/zod-openapi';
import {
  BulkEmailRequestSchema,
  BulkEmailResponseSchema,
  ErrorSchema,
  HealthResponseSchema,
  HelloWorldSchema,
  SendEmailRequestSchema,
  SendEmailResponseSchema,
  TemplatesResponseSchema,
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
  path: '/api/v1/notifications/email/send',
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
    503: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'Email service not configured',
    },
  },
});

export const SendBulkEmailRoute = createRoute({
  method: 'post',
  path: '/api/v1/notifications/email/bulk',
  request: {
    body: {
      content: {
        'application/json': { schema: BulkEmailRequestSchema },
      },
    },
  },
  responses: {
    200: {
      content: { 'application/json': { schema: BulkEmailResponseSchema } },
      description: 'Bulk emails processed',
    },
    400: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'Bad request',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'Server error',
    },
    503: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'Email service not configured',
    },
  },
});

export const GetTemplatesRoute = createRoute({
  method: 'get',
  path: '/api/v1/notifications/templates',
  responses: {
    200: {
      content: { 'application/json': { schema: TemplatesResponseSchema } },
      description: 'Available email templates',
    },
  },
});

export const GetNotificationsHealthRoute = createRoute({
  method: 'get',
  path: '/api/v1/notifications/health',
  responses: {
    200: {
      content: { 'application/json': { schema: HealthResponseSchema } },
      description: 'Service health status',
    },
  },
});

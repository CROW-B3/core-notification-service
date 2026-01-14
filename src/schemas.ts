import { z } from '@hono/zod-openapi';

export const HelloWorldSchema = z
  .object({
    text: z.string(),
  })
  .openapi('HelloWorld');

export const SendEmailRequestSchema = z
  .object({
    to: z.string().email(),
    template: z.enum(['organization-invite', 'welcome', 'password-reset']),
    data: z.record(z.unknown()),
  })
  .openapi('SendEmailRequest');

export const SendEmailResponseSchema = z
  .object({
    success: z.boolean(),
    messageId: z.string().optional(),
    error: z.string().optional(),
  })
  .openapi('SendEmailResponse');

export const ErrorSchema = z
  .object({
    error: z.string(),
  })
  .openapi('Error');

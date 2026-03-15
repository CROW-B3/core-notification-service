import { z } from '@hono/zod-openapi';

export const HelloWorldSchema = z
  .object({
    text: z.string(),
  })
  .openapi('HelloWorld');

export const SendEmailRequestSchema = z
  .object({
    to: z.string().email(),
    subject: z.string().optional(),
    template: z.string(),
    data: z.record(z.string(), z.unknown()),
  })
  .openapi('SendEmailRequest');

export const SendEmailResponseSchema = z
  .object({
    success: z.boolean(),
    messageId: z.string().optional(),
    error: z.string().optional(),
  })
  .openapi('SendEmailResponse');

export const BulkEmailRequestSchema = z
  .object({
    recipients: z
      .array(
        z.object({
          to: z.string().email(),
          data: z.record(z.string(), z.unknown()),
        })
      )
      .max(100),
    template: z.string(),
  })
  .openapi('BulkEmailRequest');

export const BulkEmailResponseSchema = z
  .object({
    success: z.boolean(),
    sent: z.number(),
    failed: z.number(),
    errors: z.array(z.string()).optional(),
  })
  .openapi('BulkEmailResponse');

export const TemplateSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
  })
  .openapi('Template');

export const TemplatesResponseSchema = z
  .object({
    templates: z.array(TemplateSchema),
  })
  .openapi('TemplatesResponse');

export const HealthResponseSchema = z
  .object({
    status: z.string(),
    timestamp: z.string(),
    service: z.string(),
    version: z.string(),
    environment: z.string(),
  })
  .openapi('HealthResponse');

export const ErrorSchema = z
  .object({
    error: z.string(),
  })
  .openapi('Error');

export interface EmailQueueMessage {
  id: string;
  to: string;
  template: string;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface Environment {
  RESEND_API_KEY: string;
  ENVIRONMENT: string;
  FROM_EMAIL: string;
  FROM_NAME: string;
}

export const HelloWorldSchema = z
  .object({
    text: z.string(),
  })
  .openapi('User');

export const SendEmailSchema = z
  .object({
    to: z.string(),
    template: z.enum(['organization-invite', 'welcome', 'verification']),
    data: z.record(z.string(), z.unknown()),
  })
  .openapi('SendEmail');

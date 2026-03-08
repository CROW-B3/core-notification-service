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
  BETTER_AUTH_SECRET: string;
  AUTH_SERVICE_URL: string;
  EMAIL_QUEUE?: Queue<EmailQueueMessage>;
  SERVICE_API_KEY_AUTH?: string;
  SERVICE_API_KEY_ORGANIZATION?: string;
  SERVICE_API_KEY_BILLING?: string;
  SERVICE_API_KEY_NOTIFICATION?: string;
  INTERNAL_GATEWAY_KEY?: string;
}

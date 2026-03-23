import { describe, it, expect, vi, beforeEach } from 'vitest';

// ── Mocks ──────────────────────────────────────────────────────────────
const createMockQueue = () => ({
  send: vi.fn(),
  sendBatch: vi.fn(),
});

const mockEnv = {
  RESEND_API_KEY: 'test-resend-key',
  ENVIRONMENT: 'local',
  FROM_EMAIL: 'noreply@test.com',
  FROM_NAME: 'CROW Test',
  BETTER_AUTH_SECRET: 'test-secret',
  AUTH_SERVICE_URL: 'http://localhost:3001',
  USER_SERVICE_URL: 'http://localhost:8002',
  EMAIL_QUEUE: createMockQueue(),
  INTERNAL_GATEWAY_KEY: 'test-key',
  SERVICE_API_KEY_NOTIFICATION: 'svc-notif-key',
};

// Notification service exports { fetch, queue }
import notifService from '../index';

const request = async (
  path: string,
  init?: RequestInit
): Promise<Response> => {
  const url = `http://localhost${path}`;
  const req = new Request(url, init);
  return notifService.fetch(req, mockEnv, {} as ExecutionContext);
};

describe('core-notification-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Root / Hello World ────────────────────────────────────────────
  describe('GET /', () => {
    it('returns 200 with hello message', async () => {
      const res = await request('/');
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('text', 'Hello from Notification Service!');
    });
  });

  // ── Health Checks ─────────────────────────────────────────────────
  describe('GET /health', () => {
    it('returns 200 with healthy status', async () => {
      const res = await request('/health');
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('status', 'healthy');
      expect(body).toHaveProperty('timestamp');
    });
  });

  describe('GET /health/ready', () => {
    it('returns 200 with readiness info', async () => {
      const res = await request('/health/ready');
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('ready', true);
      expect(body).toHaveProperty('checks');
    });
  });

  describe('GET /api/v1/notifications/health', () => {
    it('returns 200 with service health info', async () => {
      const res = await request('/api/v1/notifications/health', {
        headers: {
          'X-Internal-Key': 'test-key',
        },
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('status', 'healthy');
      expect(body).toHaveProperty('service', 'notification-service');
    });
  });

  // ── Auth Middleware ────────────────────────────────────────────────
  describe('Auth middleware', () => {
    it('returns 401 when no auth on /api/v1 routes', async () => {
      const res = await request('/api/v1/notifications/health');
      expect(res.status).toBe(401);
    });

    it('allows access with X-Internal-Key', async () => {
      const res = await request('/api/v1/notifications/health', {
        headers: { 'X-Internal-Key': 'test-key' },
      });
      expect(res.status).toBe(200);
    });
  });

  // ── GET /api/v1/notifications/templates ───────────────────────────
  describe('GET /api/v1/notifications/templates', () => {
    it('returns templates list', async () => {
      const res = await request('/api/v1/notifications/templates', {
        headers: {
          'X-Internal-Key': 'test-key',
        },
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('templates');
      expect(Array.isArray(body.templates)).toBe(true);
    });
  });

  // ── POST /api/v1/notifications/email/send ─────────────────────────
  describe('POST /api/v1/notifications/email/send', () => {
    it('returns 401 without auth', async () => {
      const res = await request('/api/v1/notifications/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: 'test@example.com',
          template: 'welcome',
          data: { name: 'Test' },
        }),
      });
      expect(res.status).toBe(401);
    });
  });

  // ── POST /api/v1/notifications/send (internal send) ───────────────
  describe('POST /api/v1/notifications/send', () => {
    it('returns 400 when missing required fields', async () => {
      const res = await request('/api/v1/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': 'test-key',
        },
        body: JSON.stringify({}),
      });
      expect(res.status).toBe(400);
    });
  });

  // ── POST /api/v1/notifications/email (direct email) ───────────────
  describe('POST /api/v1/notifications/email', () => {
    it('returns 400 when missing required fields', async () => {
      const res = await request('/api/v1/notifications/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': 'test-key',
        },
        body: JSON.stringify({ to: 'test@example.com' }),
      });
      expect(res.status).toBe(400);
    });
  });

  // ── POST /api/v1/notifications/queue ──────────────────────────────
  describe('POST /api/v1/notifications/queue', () => {
    it('queues a notification when queue is available', async () => {
      const res = await request('/api/v1/notifications/queue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': 'test-key',
        },
        body: JSON.stringify({
          to: 'test@example.com',
          template: 'welcome',
          data: { name: 'Test' },
        }),
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('queued', true);
    });

    it('returns 400 when missing required field: to', async () => {
      const res = await request('/api/v1/notifications/queue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': 'test-key',
        },
        body: JSON.stringify({ template: 'welcome' }),
      });
      expect(res.status).toBe(400);
    });
  });

  // ── Not Found ─────────────────────────────────────────────────────
  describe('Not found handler', () => {
    it('returns 404 for unknown routes', async () => {
      const res = await request('/does-not-exist');
      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body).toHaveProperty('error', 'Not Found');
    });
  });
});

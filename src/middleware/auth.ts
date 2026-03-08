import type { Context, Next } from 'hono';
import { verify } from 'hono/jwt';

// JWKS cache — 5-minute TTL to honour key rotations
let cachedJWKS: Record<string, unknown> | null = null;
let cacheExpiry = 0;

const fetchJWKS = async (authServiceUrl: string) => {
  const now = Date.now() / 1000;
  if (cachedJWKS && now < cacheExpiry) return cachedJWKS;
  const res = await fetch(`${authServiceUrl}/api/v1/auth/jwks`);
  if (!res.ok) throw new Error('Failed to fetch JWKS');
  cachedJWKS = (await res.json()) as Record<string, unknown>;
  cacheExpiry = now + 300;
  return cachedJWKS;
};

const verifyRS256Token = async (
  token: string,
  authServiceUrl: string
): Promise<Record<string, unknown> | null> => {
  try {
    const jwks = await fetchJWKS(authServiceUrl);
    const [headerB64] = token.split('.');
    const header = JSON.parse(
      atob(headerB64.replace(/-/g, '+').replace(/_/g, '/'))
    );
    const keys = (jwks as { keys: { kid: string }[] }).keys;
    const key = keys.find(k => k.kid === header.kid);
    if (!key) return null;

    const res = await fetch(`${authServiceUrl}/api/v1/auth/jwt/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) return null;
    const result = (await res.json()) as { payload: Record<string, unknown> };
    return result.payload;
  } catch {
    return null;
  }
};

export const jwtAuth = (secret: string, authServiceUrl?: string) => {
  return async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return c.json(
        { error: 'Unauthorized', message: 'No authentication token provided' },
        401
      );
    }

    const token = authHeader.substring(7);

    // Prefer RS256 JWKS verification when authServiceUrl is provided
    if (authServiceUrl) {
      const payload = await verifyRS256Token(token, authServiceUrl);
      if (!payload) {
        return c.json(
          { error: 'Unauthorized', message: 'Invalid or expired token' },
          401
        );
      }
      const exp = payload.exp as number | undefined;
      if (exp && exp < Date.now() / 1000) {
        return c.json({ error: 'Unauthorized', message: 'Token expired' }, 401);
      }
      c.set('jwtPayload', payload);
      c.set('isSystem', false);
      return next();
    }

    // Fallback: HS256 for environments without an auth service URL
    try {
      const payload = await verify(token, secret, 'HS256');
      c.set('jwtPayload', payload);
      c.set('isSystem', false);
      return next();
    } catch {
      return c.json(
        { error: 'Unauthorized', message: 'Invalid or expired token' },
        401
      );
    }
  };
};

export const systemJwtAuth = (secret: string) => {
  return async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return c.json(
        { error: 'Unauthorized', message: 'No authentication token provided' },
        401
      );
    }

    const token = authHeader.substring(7);

    try {
      const payload = await verify(token, secret, 'HS256');

      if (payload.type !== 'system') {
        return c.json(
          { error: 'Unauthorized', message: 'System token required' },
          401
        );
      }

      c.set('jwtPayload', payload);
      c.set('isSystem', true);
      return next();
    } catch {
      return c.json(
        { error: 'Unauthorized', message: 'Invalid or expired token' },
        401
      );
    }
  };
};

export const requirePermission = (permission: string) => {
  return async (c: Context, next: Next) => {
    const isSystem = c.get('isSystem');
    if (isSystem) return next();

    const payload = c.get('jwtPayload');
    const permissions = (payload?.permissions as Record<string, boolean>) || {};

    if (!permissions[permission]) {
      return c.json(
        { error: 'Forbidden', message: `Missing permission: ${permission}` },
        403
      );
    }

    return next();
  };
};

export const requireRole = (role: 'admin' | 'member') => {
  return async (c: Context, next: Next) => {
    const isSystem = c.get('isSystem');
    if (isSystem) return next();

    const payload = c.get('jwtPayload');
    if (payload?.role !== role) {
      return c.json(
        { error: 'Forbidden', message: `Requires ${role} role` },
        403
      );
    }

    return next();
  };
};

export const systemOnly = () => {
  return async (c: Context, next: Next) => {
    const isSystem = c.get('isSystem');
    if (!isSystem) {
      return c.json({ error: 'Forbidden', message: 'System access only' }, 403);
    }
    return next();
  };
};

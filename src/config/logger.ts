import type { Environment } from '../types';

// Cloudflare Workers do not support pino transports (Node.js streams).
// We use a lightweight console-based logger that matches the pino Logger interface
// well enough for our handleErrorResponse usage.

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

interface LogFn {
  (obj: Record<string, unknown>, msg?: string): void;
  (msg: string): void;
}

export interface SimpleLogger {
  debug: LogFn;
  info: LogFn;
  warn: LogFn;
  error: LogFn;
}

function buildLogFn(
  level: LogLevel,
  minLevel: LogLevel,
  environment: string
): LogFn {
  return (objOrMsg: Record<string, unknown> | string, msg?: string) => {
    if (LEVEL_RANK[level] < LEVEL_RANK[minLevel]) return;

    const timestamp = new Date().toISOString();
    const message = typeof objOrMsg === 'string' ? objOrMsg : (msg ?? '');
    const extra = typeof objOrMsg === 'object' ? objOrMsg : {};

    const entry = JSON.stringify({
      level,
      time: timestamp,
      environment,
      msg: message,
      ...extra,
    });

    if (level === 'error' || level === 'warn') {
      console.error(entry);
    } else {
      console.warn(entry);
    }
  };
}

function getLogLevel(env: Environment): LogLevel {
  const environment = env.ENVIRONMENT || 'prod';
  if (environment === 'local') return 'debug';
  if (environment === 'dev') return 'info';
  return 'warn';
}

export function createLogger(env: Environment): SimpleLogger {
  const minLevel = getLogLevel(env);
  const environment = env.ENVIRONMENT || 'prod';

  return {
    debug: buildLogFn('debug', minLevel, environment),
    info: buildLogFn('info', minLevel, environment),
    warn: buildLogFn('warn', minLevel, environment),
    error: buildLogFn('error', minLevel, environment),
  };
}

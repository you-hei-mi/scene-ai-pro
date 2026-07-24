type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  service: string;
  traceId?: string;
  message: string;
  metadata?: Record<string, unknown>;
}

const SENSITIVE_KEYS = ["password", "token", "apiKey", "email", "phone", "ip", "authorization"];

function sanitize(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k.toLowerCase()))) {
      result[key] = "***REDACTED***";
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      result[key] = sanitize(value as Record<string, unknown>);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function log(level: LogLevel, service: string, message: string, metadata?: Record<string, unknown>): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    service,
    message,
    metadata: metadata ? sanitize(metadata) : undefined,
  };

  const output = JSON.stringify(entry);
  if (level === "error") {
    console.error(output);
  } else if (level === "warn") {
    console.warn(output);
  } else {
    console.log(output);
  }
}

export const logger = {
  debug: (service: string, msg: string, meta?: Record<string, unknown>) => log("debug", service, msg, meta),
  info: (service: string, msg: string, meta?: Record<string, unknown>) => log("info", service, msg, meta),
  warn: (service: string, msg: string, meta?: Record<string, unknown>) => log("warn", service, msg, meta),
  error: (service: string, msg: string, meta?: Record<string, unknown>) => log("error", service, msg, meta),
};

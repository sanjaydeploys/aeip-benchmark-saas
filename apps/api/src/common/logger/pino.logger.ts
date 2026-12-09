// apps/api/src/common/logger/pino.logger.ts
import pino from 'pino';
import redact from 'pino-redact';

const redactionPaths = ['req.headers.authorization', 'res.body.password', 'user.password'];

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level(label) {
      return { level: label };
    },
  },
  base: null,
  timestamp: () => `,"time":"${new Date().toISOString()}"`,
  hooks: {
    logMethod(inputArgs, method) {
      const obj = typeof inputArgs[0] === 'object' ? inputArgs[0] : {};
      const msg = typeof inputArgs[0] === 'string' ? inputArgs[0] : inputArgs[1];
      return method.call(this, redact(redactionPaths, obj), msg);
    },
  },
});

export const childLogger = (bindings: Record<string, unknown>) => logger.child(bindings);
export default logger;

import type { LoggerOptions } from 'pino';
import { env, isProd } from '../utils/env.js';

export const loggerOptions: LoggerOptions = {
  level: env.LOG_LEVEL,
  transport: isProd
    ? undefined
    : {
        target: 'pino-pretty',
        options: { translateTime: true }
      }
};

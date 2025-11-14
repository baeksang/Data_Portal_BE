import Fastify, { type FastifyInstance } from 'fastify';
import helmet from '@fastify/helmet';
import sensible from '@fastify/sensible';
import multipart from '@fastify/multipart';
import formbody from '@fastify/formbody';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

import corsPlugin from './plugins/cors.js';
import rateLimitPlugin from './plugins/rateLimit.js';
import swaggerPlugin from './plugins/swagger.js';
// import sqlPlugin from './plugins/sql.js';
import axiosPlugin from './plugins/axios.js';
import { loggerOptions } from './plugins/logger.js';
// import { hasAzureSqlConfig } from './utils/env.js';
import routes from './routes/index.js';

export async function buildApp() {
  const app = Fastify({ logger: loggerOptions });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  const f = app.withTypeProvider<ZodTypeProvider>();

  await f.register(helmet, { contentSecurityPolicy: false });
  await f.register(sensible);
  await f.register(multipart);
  await f.register(formbody);
  await f.register(corsPlugin);
  await f.register(rateLimitPlugin);
  await f.register(swaggerPlugin);
  // Azure SQL integration disabled until firewall access is configured.
  // if (hasAzureSqlConfig) {
  //   await f.register(sqlPlugin);
  // } else {
  //   app.log.warn('Azure SQL configuration missing; metadata persistence disabled.');
  // }
  await f.register(axiosPlugin);
  await f.register(routes);

  registerProcessCleanup(f);

  await f.ready();
  return f;
}

let shutdownHandlersRegistered = false;

function registerProcessCleanup(app: FastifyInstance) {
  if (shutdownHandlersRegistered) return;
  shutdownHandlersRegistered = true;

  const exit = async (code: number) => {
    if (app.server.listening) {
      try {
        await app.close();
      } catch (err) {
        app.log.error({ err }, 'Error while closing Fastify instance');
      }
    }
    process.exit(code);
  };

  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGQUIT'];
  signals.forEach((signal) => {
    process.once(signal, () => exit(0));
  });

  process.once('uncaughtException', async (error) => {
    app.log.error({ error }, 'Uncaught exception, shutting down');
    await exit(1);
  });

  process.once('unhandledRejection', async (reason) => {
    app.log.error({ reason }, 'Unhandled rejection, shutting down');
    await exit(1);
  });
}

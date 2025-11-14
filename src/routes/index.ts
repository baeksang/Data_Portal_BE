import fp from 'fastify-plugin';
import healthRoutes from './health.js';
import snowflakeDatabaseRoutes from './snowflake/databases.js';
import { FastifyPluginAsync } from 'fastify';


const registerRoutes = fp(async (app) => {
  await app.register(healthRoutes);
  await app.register(snowflakeDatabaseRoutes, { prefix: '/api/snowflake' });
  
});

export default registerRoutes;

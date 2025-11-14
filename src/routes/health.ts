import fp from 'fastify-plugin';

const healthRoutes = fp(async (app) => {
  app.get('/health', async () => ({ ok: true, ts: Date.now() }));

  app.get('/', async () => ({
    name: 'New Data Portal API',
    docs: '/docs',
    health: '/health',
    ts: Date.now()
  }));
});

export default healthRoutes;

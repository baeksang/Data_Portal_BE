import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';

export default fp(async (app) => {
  await app.register(swagger, {
    openapi: {
      info: { title: 'Data Portal API', version: '1.0.0' }
    }
  });
  await app.register(swaggerUI, { routePrefix: '/docs', staticCSP: true });
});

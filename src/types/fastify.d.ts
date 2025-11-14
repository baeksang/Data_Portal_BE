import type sql from 'mssql';

declare module 'fastify' {
  interface FastifyInstance {
    // Optional Azure SQL connection hung off the Fastify instance when the plugin is enabled.
    mssql?: sql.ConnectionPool;
  }
}

// Azure SQL plugin temporarily disabled per firewall restrictions.
// Keeping the previous implementation here for reference.
//
// import fp from 'fastify-plugin';
// import sql from 'mssql';
// import { env } from '../utils/env.js';
//
// declare module 'fastify' {
//   interface FastifyInstance {
//     mssql?: sql.ConnectionPool;
//   }
// }
//
// export default fp(async (app) => {
//   if (!env.AZSQL_SERVER || !env.AZSQL_DB || !env.AZSQL_USER || !env.AZSQL_PASSWORD) {
//     app.log.warn('Skipping Azure SQL connection; required env vars are missing.');
//     return;
//   }
//
//   const pool = await sql.connect({
//     server: env.AZSQL_SERVER,
//     database: env.AZSQL_DB,
//     user: env.AZSQL_USER,
//     password: env.AZSQL_PASSWORD,
//     options: { encrypt: env.AZSQL_ENCRYPT === 'true' }
//   });
//
//   app.decorate('mssql', pool);
//
//   app.addHook('onClose', async () => {
//     await pool.close();
//   });
// });

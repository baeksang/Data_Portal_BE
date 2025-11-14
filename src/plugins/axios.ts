import fp from 'fastify-plugin';
import axios, { AxiosInstance } from 'axios';
import { env } from '../utils/env.js';

declare module 'fastify' {
  interface FastifyInstance {
    http: AxiosInstance;
  }
}

export default fp(async (app) => {
  const instance = axios.create({
    baseURL: `https://${env.SNOWFLAKE_REGION_HOST}`,
    timeout: 30000
  });
  app.decorate('http', instance);
});

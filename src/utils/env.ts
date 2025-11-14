import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.string().default('8080'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.string().default('info'),

  SNOWFLAKE_ACCOUNT: z.string(),
  SNOWFLAKE_REGION_HOST: z.string(),

  OAUTH_ACCESS_TOKEN: z.string().optional(),
  SNOWFLAKE_PRIVATE_KEY_BASE64: z.string().optional(),
  SNOWFLAKE_KEY_FINGERPRINT: z.string().optional(),
  SNOWFLAKE_ISSUER: z.string().optional(),
  SNOWFLAKE_SUBJECT: z.string().optional(),

  AZSQL_SERVER: z.string().optional(),
  AZSQL_DB: z.string().optional(),
  AZSQL_USER: z.string().optional(),
  AZSQL_PASSWORD: z.string().optional(),
  AZSQL_ENCRYPT: z.string().default('true')
});

export const env = EnvSchema.parse(process.env);
export const isProd = env.NODE_ENV === 'production';
export const isDev = env.NODE_ENV === 'development';
export const isTest = env.NODE_ENV === 'test';
export const hasAzureSqlConfig =
  Boolean(env.AZSQL_SERVER) &&
  Boolean(env.AZSQL_DB) &&
  Boolean(env.AZSQL_USER) &&
  Boolean(env.AZSQL_PASSWORD);

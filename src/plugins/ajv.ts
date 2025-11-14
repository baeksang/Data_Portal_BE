// import { FastifyInstance } from 'fastify';
// import { env } from '../utils/env.js';
// import type{ TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
// import Ajv from 'ajv';
// import addFormats from 'ajv-formats';
// import fp from 'fastify-plugin';
// import fastifyAjvCompiler from '@fastify/ajv-compiler';

// export default fp(async (app: FastifyInstance) => {
//   const ajv = new Ajv({ removeAdditional: 'failing', coerceTypes: true, useDefaults: true, strict: false });
//   addFormats(ajv);

//   app.setValidatorCompiler(fastifyAjvCompiler({ ajv }));
//   app.withTypeProvider<TypeBoxTypeProvider>();
// });

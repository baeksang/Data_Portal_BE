import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { z } from 'zod';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
// import { MetaRepo } from '../../services/metaRepo.js';
import { listDatabases, listSchemas, listTables } from '../../services/snowflakeService.js';


// function getMetaRepo(app: FastifyInstance) {
//   if (!app.mssql) {
//     throw app.httpErrors.badRequest('Metadata persistence is disabled.');
//   }
//   return new MetaRepo(app.mssql);
// }

const plugin: FastifyPluginAsync = async (app) => {

  // showLimit 에 대한 접근 전략은 고민이 필요한 부분 


  /**
   * 1) Databases
   * GET /api/snowflake/databases?like=&startsWith=&showLimit=&fromName=&history=
   */
  app.get('/databases', {
    schema: {
      tags: ['snowflake'],
      summary: 'Lists accessible databases',
      querystring: {
        type: 'object',
        properties: {
          like: { type: 'string' },
          startsWith: { type: 'string' },
          showLimit: { type: 'integer', minimum: 1, maximum: 10000 },
          fromName: { type: 'string' },
          history: { type: 'boolean' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            count: { type: 'integer' },
            data: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    }
  }, async (req) => {
    const q = req.query as {
      like?: string;
      startsWith?: string;
      showLimit?: number;
      fromName?: string;
      history?: boolean;
    };

    const data = await listDatabases(app.http, q);
    return { count: data.length, data };
  });

  /**
   * 2) Schemas
   * GET /api/snowflake/databases/:database/schemas?like=&startsWith=&showLimit=&fromName=&history=
   */
  app.get('/databases/:database/schemas', {
    schema: {
      tags: ['snowflake'],
      summary: 'Lists the available schemas in a database',
      params: {
        type: 'object',
        required: ['database'],
        properties: {
          database: { type: 'string', minLength: 1 }
        }
      },
      querystring: {
        type: 'object',
        properties: {
          like: { type: 'string' },
          startsWith: { type: 'string' },
          showLimit: { type: 'integer', minimum: 1, maximum: 10000 },
          fromName: { type: 'string' },
          history: { type: 'boolean' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            database: { type: 'string' },
            count: { type: 'integer' },
            data: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    }
  }, async (req) => {
    const { database } = req.params as { database: string };
    const q = req.query as {
      like?: string;
      startsWith?: string;
      showLimit?: number;
      fromName?: string;
      history?: boolean;
    };

    const data = await listSchemas(app.http, database, q);
    return { database, count: data.length, data };
  });

  /**
   * 3) Tables
   * GET /api/snowflake/databases/:database/schemas/:schema/tables?like=&startsWith=&showLimit=&fromName=&history=&deep=
   
  *  deep: true 일 경우, 테이블의 모든 메타정보(컬럼 등) 포함
   *  모든 테이블의 열 및 제약 조건에 대한 전체 세부 정보를 나열하려면 recursive 쿼리 매개 변수를 추가하고 그림과 같이 값을 true 로 설정합니다. 
   *  여러 개의 복잡한 테이블이 있는 경우 이 쿼리 매개 변수를 활성화하면 연결에 오버로드가 발생할 수 있습니다.
   *  GET /api/snowflake/databases/:database/schemas/:schema/tables?like=&startsWith=&showLimit=&fromName=&history=&deep=&recursive=
   */
  app.get('/databases/:database/schemas/:schema/tables', {
    schema: {
      tags: ['snowflake'],
      summary: 'Lists accessible tables in a schema',
      params: {
        type: 'object',
        required: ['database', 'schema'],
        properties: {
          database: { type: 'string', minLength: 1 },
          schema: { type: 'string', minLength: 1 }
        }
      },
      querystring: {
        type: 'object',
        properties: {
          like: { type: 'string' },
          startsWith: { type: 'string' },
          showLimit: { type: 'integer', minimum: 1, maximum: 10000 },
          fromName: { type: 'string' },
          history: { type: 'boolean' },
          deep: { type: 'boolean' },
          // recursive: { type: 'boolean'}    // 자습서에 설명은 되어 있지만 실제 스노우플레이크 API에는 없는 파라미터임 확인 필요함  https://docs.snowflake.com/ko/developer-guide/snowflake-rest-api/tutorials/tutorial-1#what-s-next
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            database: { type: 'string' },
            schema: { type: 'string' },
            count: { type: 'integer' },
            data: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    }
  }, async (req) => {
    const { database, schema } = req.params as { database: string; schema: string };
    const q = req.query as {
      like?: string;
      startsWith?: string;
      showLimit?: number;
      fromName?: string;
      history?: boolean;
      deep?: boolean;
    };

    const data = await listTables(app.http, database, schema, q);
    return { database, schema, count: data.length, data };
  });
};

export default plugin;
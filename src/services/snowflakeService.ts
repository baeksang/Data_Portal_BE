
import type { AxiosInstance } from 'axios';
import { env } from '../utils/env.js';
import {
  // Query types
  DatabaseListQuery,
  SchemaListQuery,
  TableListQuery,
  // Raw response types
  SnowflakeDatabaseRaw,
  SnowflakeSchemaRaw,
  SnowflakeTableRaw,
  // Normalized public types
  Database,
  Schema,
  Table,  
} from '../types/snowflake-public.js';


/** =======================================
 * 공통 유틸
 * ======================================== */

class MissingSnowflakeTokenError extends Error {
  constructor() {
    super('Snowflake access token is missing. Provide OAUTH_ACCESS_TOKEN or extend token generation logic.');
  }
}

function getAuthHeader() {
  const token = env.OAUTH_ACCESS_TOKEN;
  if (!token) throw new MissingSnowflakeTokenError();
  return { Authorization: `Bearer ${token}` };
}

type RestEnvelope<TItem> = 
  | { data: TItem[] }
  | { databases: TItem[] }
  | { schemas: TItem[] }
  | { tables: TItem[] }

function extractArray<T>(payload: RestEnvelope<T>): T[] {
  if ((payload as any).data) return (payload as any).data as T[];
  if ((payload as any).databases) return (payload as any).databases as T[];
  if ((payload as any).schemas) return (payload as any).schemas as T[];
  if ((payload as any).tables) return (payload as any).tables as T[];
  return [];
}

function buildQuery(query: Record<string, any>) {
  const q: Record<string, any> = {};
  if (!query) return q;
  // undefined는 포함하지 않음
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined) {
      q[k] = v;
    }
  }
  return q;
}

/** 공통 : 페이지 전체 순회 수집 */ 
async function fetchAllPages<T>(
  http: AxiosInstance,
  path: string,
  query?: Record<string, any> 
): Promise<T[]> {
  const pageSize = Math.min(Math.max(query?.showLimit ?? 1000, 1), 10000);
  let forName: string | undefined = query?.forName;
  const out: T[] = [];

  for (let i = 0; i < 10000; i++) {
    const headers = getAuthHeader();
    const params = buildQuery({
      ...query,
      showLimit: pageSize,
      fromName: forName
    });
    const { data } = await http.get<RestEnvelope<T>>(path, { headers, params });
    const items = extractArray(data);
    
    const rows = extractArray<T>(data);
    if ( !rows.length ) break;
    out.push(...rows);
   
    // 다음 페이지 커서 = 마지막 아이템의 name (스펙기준)
    const last = rows[rows.length - 1] as any;
    const lastName: string | undefined = 
      last?.name || last?.schema_name || last?.table_name || last?.database_name;
    if (!lastName || rows.length < pageSize) break;
    
    forName = lastName;
  }
  return out;
}
 
/** ==========================================
 * Raw -> Normalized 매퍼
 * =========================================== */

function mapDatabase(r: SnowflakeDatabaseRaw): Database {
  return {
    name: r.name,
    createdOn: r.created_on,
    kind: r.kind,
    isDefault: r.is_default,
    isCurrent: r.is_current,
    owner: r.owner ?? null,
    comment: r.comment ?? null,
    dataRetentionTimeInDays: r.data_retention_time_in_days,
    droppedOn: r.dropped_on ?? null,
    defaultDdlCollation: r.default_ddl_collation,
    logLevel: r.log_level,
    traceLevel: r.trace_level,
    _raw: r
  };
}

function mapSchema(r: SnowflakeSchemaRaw): Schema {
  return {
    databaseName: r.database_name ?? '',
    name: r.name,
    createdOn: r.created_on,
    kind: r.kind,
    isDefault: r.is_default,
    isCurrent: r.is_current,
    owner: r.owner ?? null,
    comment: r.comment ?? null,
    managedAccess: r.managed_access,
    dataRetentionTimeInDays: r.data_retention_time_in_days,
    droppedOn: r.dropped_on ?? null,
    defaultDdlCollation: r.default_ddl_collation,
    logLevel: r.log_level,
    traceLevel: r.trace_level,
    _raw: r
  };
}

function mapTable(r: SnowflakeTableRaw): Table {
  return {
    databaseName: r.database_name ?? '',
    schemaName: r.schema_name ?? '',
    name: r.name,    
    kind: r.kind,
    tableType: r.table_type ?? null,
    createdOn: r.created_on,
    rows: r.rows ?? null,
    bytes: r.bytes ?? null,
    owner: r.owner ?? null,
    comment: r.comment ?? null,
    clusterBy: r.cluster_by,
    enableSchemaEvolution: r.enable_schema_evolution,
    changeTracking: r.change_tracking,
    dataRetentionTimeInDays: r.data_retention_time_in_days,
    maxDataExtensionTimeInDays: r.max_data_extension_time_in_days,
    defaultDdlCollation: r.default_ddl_collation,
    columns: Array.isArray(r.columns)
      ? r.columns.map((c) => ({
          name: c.name,
          datatype: c.datatype,
          nullable: c.nullable,
          collate: c.collate,
          default: c.default ?? null,
          autoincrement: c.autoincrement,
          autoincrementStart: c.autoincrement_start,
          autoincrementIncrement: c.autoincrement_increment,
          comment: c.comment ?? null,
          _raw: c
        }))
      : undefined,
    constraints: Array.isArray(r.constraints)
      ? r.constraints.map((k) => ({
          name: k.name,
          columnNames: k.column_names,
          constraintType: k.constraint_type,
          comment: k.comment ?? null,
          _raw: k
        }))
      : undefined,
    droppedOn: r.dropped_on ?? null,
    automaticClustering: r.automatic_clustering,
    searchOptimization: r.search_optimization,
    searchOptimizationProgress: r.search_optimization_progress ?? null,
    searchOptimizationBytes: r.search_optimization_bytes ?? null,  
    _raw: r
  };
}
    
/** ==========================================
 * 1) Databases
 * ========================================== */

// Raw 그 자체 
export async function listDatabasesRaw(
  http: AxiosInstance,
  query?: DatabaseListQuery
): Promise<SnowflakeDatabaseRaw[]> {
  return await fetchAllPages<SnowflakeDatabaseRaw>(http, '/api/v2/databases', query);
}

// Normalized
export async function listDatabases(
  http: AxiosInstance,
  query?: DatabaseListQuery
): Promise<Database[]> {
  const raws =  await listDatabasesRaw(http, query);
  return raws.map(mapDatabase);
}

/** ==========================================
 * 2) Schemas
 * ========================================== */
  
// Raw 그 자체 
export async function listSchemasRaw(
  http: AxiosInstance,
  database: string,
  query?: SchemaListQuery
): Promise<SnowflakeSchemaRaw[]> {
  const path = `/api/v2/databases/${encodeURIComponent(database)}/schemas`;
  return await fetchAllPages<SnowflakeSchemaRaw>(http, path, query);
}

// Normalized
export async function listSchemas(
  http: AxiosInstance,
  database: string,
  query?: SchemaListQuery
): Promise<Schema[]> {
  const raws =  await listSchemasRaw(http, database, query);
  // 일부 응답은 database_name이 비어 있을 수 있어 보강
  return raws.map((r) => mapSchema({ database_name: database, ...r }));
}

/** ==========================================
 * 3) Tables
 * ========================================== */
  
// Raw 그 자체 
export async function listTablesRaw(
  http: AxiosInstance,
  database: string,
  schema: string,
  query?: TableListQuery
): Promise<SnowflakeTableRaw[]> {
  const path = `/api/v2/databases/${encodeURIComponent(database)}/schemas/${encodeURIComponent(schema)}/tables`;
  return await fetchAllPages<SnowflakeTableRaw>(http, path, query);
}

// Normalized
export async function listTables(
  http: AxiosInstance,
  database: string,
  schema: string,
  query?: TableListQuery
): Promise<Table[]> {
  const raws =  await listTablesRaw(http, database, schema, query);
  // 일부 응답은 database_name/schema_name이 비어 있을 수 있어 보강
  return raws.map((r) => mapTable({ database_name: database, schema_name: schema, ...r }));
}


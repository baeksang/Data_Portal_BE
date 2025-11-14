/** =============================
 *  Query Parameter Types
 *  (REST 요청에 그대로 매핑)
 *  ============================= */

export interface DatabaseListQuery {
  like?: string;         // case-insensitive + SQL wildcard
  startsWith?: string;   // case-sensitive prefix
  showLimit?: number;    // page size
  fromName?: string;     // page cursor (name 이후부터)
  history?: boolean;     // dropped 포함 여부
}

export interface SchemaListQuery {
  like?: string;
  startsWith?: string;
  showLimit?: number;
  fromName?: string;
  history?: boolean;     // 기본 false
}

export interface TableListQuery {
  like?: string;
  startsWith?: string;
  showLimit?: number;
  fromName?: string;
  history?: boolean;
  deep?: boolean;        // 의존성 포함
}

/** =============================
 *  Response Raw Types (snake_case 우선)
 *  - Snowflake REST가 반환하는 필드명을 가급적 그대로 보존
 *  - 계정/버전에 따른 변형(camelCase 등)에 대응하기 위해
 *    인덱스 시그니처를 열어 둠.
 *  ============================= */

export type DatabaseKind = 'PERMANENT' | 'TRANSIENT' | (string & {});
export interface SnowflakeDatabaseRaw {
  created_on?: string; // ISO datetime
  name: string;
  kind?: DatabaseKind;
  is_default?: boolean;
  is_current?: boolean;
  origin?: string;
  owner?: string;
  comment?: string | null;
  options?: string | Record<string, unknown>; // 문서상 string readonly이나 환경별 오브젝트일 수도 있어 유연하게
  retention_time?: number;
  dropped_on?: string | null;
  budget?: string;
  owner_role_type?: 'ROLE' | 'DATABASE_ROLE' | (string & {});
  data_retention_time_in_days?: number;
  default_ddl_collation?: string;
  log_level?:
    | 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL' | 'OFF'
    | (string & {});
  max_data_extension_time_in_days?: number;
  suspend_task_after_num_failures?: number;
  trace_level?: 'ALWAYS' | 'ON_EVENT' | 'OFF' | (string & {});
  user_task_managed_initial_warehouse_size?: string;
  user_task_timeout_ms?: number;
  serverless_task_min_statement_size?: 'XSMALL' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'XLARGE' | 'XXLARGE' | (string & {});
  serverless_task_max_statement_size?: 'XSMALL' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'XLARGE' | 'XXLARGE' | (string & {});
  // 기타 예기치 않은 필드 보존
  [k: string]: unknown;
}

export type SchemaKind = 'PERMANENT' | 'TRANSIENT' | (string & {});
export interface SnowflakeSchemaRaw {
  created_on?: string;
  name: string;
  kind?: SchemaKind;
  is_default?: boolean;
  is_current?: boolean;
  database_name?: string;
  owner?: string;
  comment?: string | null;
  options?: string | Record<string, unknown>;
  managed_access?: boolean;
  retention_time?: number;
  dropped_on?: string | null;
  owner_role_type?: 'ROLE' | 'DATABASE_ROLE' | (string & {});
  budget?: string;
  data_retention_time_in_days?: number;
  default_ddl_collation?: string;
  log_level?:
    | 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL' | 'OFF'
    | (string & {});
  pipe_execution_paused?: boolean;
  max_data_extension_time_in_days?: number;
  suspend_task_after_num_failures?: number;
  trace_level?: 'ALWAYS' | 'ON_EVENT' | 'OFF' | (string & {});
  user_task_managed_initial_warehouse_size?: string;
  user_task_timeout_ms?: number;
  serverless_task_min_statement_size?: 'XSMALL' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'XLARGE' | 'XXLARGE' | (string & {});
  serverless_task_max_statement_size?: 'XSMALL' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'XLARGE' | 'XXLARGE' | (string & {});
  [k: string]: unknown;
}

export interface SnowflakeTableColumnRaw {
  name: string;
  datatype: string;
  nullable?: boolean;
  collate?: string;
  default?: string | null;
  autoincrement?: boolean;
  autoincrement_start?: number;
  autoincrement_increment?: number;
  comment?: string | null;
  // 제약은 테이블 레벨에도 별도로 올 수 있으므로 컬럼에는 최소만 둠
  [k: string]: unknown;
}

export type TableKind =
  | 'PERMANENT'
  | 'TRANSIENT'
  | 'TEMPORARY'
  | (string & {});
export type TableType =
  | 'NORMAL' | 'DYNAMIC' | 'EXTERNAL' | 'EVENT' | 'HYBRID'
  | 'ICEBERG' | 'IMMUTABLE'
  | (string & {});

export interface SnowflakeTableConstraintRaw {
  name?: string;
  column_names?: string[];
  constraint_type?: 'PrimaryKey' | (string & {});
  comment?: string | null;
  [k: string]: unknown;
}

export interface SnowflakeTableRaw {
  name: string;
  kind?: TableKind;
  cluster_by?: string[];
  enable_schema_evolution?: boolean;
  change_tracking?: boolean;
  data_retention_time_in_days?: number;
  max_data_extension_time_in_days?: number;
  default_ddl_collation?: string;
  columns?: SnowflakeTableColumnRaw[];
  constraints?: SnowflakeTableConstraintRaw[]; // 문서 기준 "One of PRIMARY KEY" 등
  created_on?: string;
  database_name?: string;
  schema_name?: string;
  rows?: number | null;
  bytes?: number | null;
  owner?: string;
  dropped_on?: string | null;
  automatic_clustering?: boolean;
  search_optimization?: boolean;
  search_optimization_progress?: number | null;
  search_optimization_bytes?: number | null;
  owner_role_type?: 'ROLE' | 'DATABASE_ROLE' | (string & {});
  budget?: string;
  table_type?: TableType | null; // readonly
  comment?: string | null;
  [k: string]: unknown;
}

/** 엔드포인트별 응답은 배열 */
export type DatabaseListResponseRaw = SnowflakeDatabaseRaw[];
export type SchemaListResponseRaw = SnowflakeSchemaRaw[];
export type TableListResponseRaw = SnowflakeTableRaw[];

/** =============================
 *  Normalized Types (내부 사용)
 *  - camelCase로 정규화
 *  - 원문은 _raw에 보존
 *  ============================= */

export interface Database {
  name: string;
  createdOn?: string;
  kind?: DatabaseKind;
  isDefault?: boolean;
  isCurrent?: boolean;
  owner?: string | null;
  comment?: string | null;
  dataRetentionTimeInDays?: number;
  droppedOn?: string | null;
  defaultDdlCollation?: string;
  logLevel?: SnowflakeDatabaseRaw['log_level'];
  traceLevel?: SnowflakeDatabaseRaw['trace_level'];
  // 그 외 원문 필드는 필요 시 _raw에서 사용
  _raw: SnowflakeDatabaseRaw;
}

export interface Schema {
  databaseName: string;
  name: string;
  createdOn?: string;
  kind?: SchemaKind;
  isDefault?: boolean;
  isCurrent?: boolean;
  owner?: string | null;
  comment?: string | null;
  managedAccess?: boolean;
  dataRetentionTimeInDays?: number;
  droppedOn?: string | null;
  defaultDdlCollation?: string;
  logLevel?: SnowflakeSchemaRaw['log_level'];
  traceLevel?: SnowflakeSchemaRaw['trace_level'];
  _raw: SnowflakeSchemaRaw;
}

export interface TableColumn {
  name: string;
  datatype: string;
  nullable?: boolean;
  collate?: string;
  default?: string | null;
  autoincrement?: boolean;
  autoincrementStart?: number;
  autoincrementIncrement?: number;
  comment?: string | null;
  _raw: SnowflakeTableColumnRaw;
}

export interface TableConstraint {
  name?: string;
  columnNames?: string[];
  constraintType?: SnowflakeTableConstraintRaw['constraint_type'];
  comment?: string | null;
  _raw: SnowflakeTableConstraintRaw;
}

export interface Table {
  databaseName: string;
  schemaName: string;
  name: string;
  kind?: TableKind;
  tableType?: TableType | null;
  createdOn?: string;
  rows?: number | null;
  bytes?: number | null;
  owner?: string | null;
  comment?: string | null;
  clusterBy?: string[];
  enableSchemaEvolution?: boolean;
  changeTracking?: boolean;
  dataRetentionTimeInDays?: number;
  maxDataExtensionTimeInDays?: number;
  defaultDdlCollation?: string;
  columns?: TableColumn[];
  constraints?: TableConstraint[];
  droppedOn?: string | null;
  automaticClustering?: boolean;
  searchOptimization?: boolean;
  searchOptimizationProgress?: number | null;
  searchOptimizationBytes?: number | null;
  _raw: SnowflakeTableRaw;
}
import sql from 'mssql';

/**  ==========================================
 * MetaRepo (Azure SQL Upsert) 관련 
 * ===========================================
 * mssql.Table을 지원하는 버전에 따라 bulk 사용법이 조금 달라서, 
 * schemas/tables는 단건 MERGE 루프, 
 * databases는 bulk+MERGE 를 사용하였습니다. 
 * 
 * 운영에선 대량일수록 Bulk → MERGE 전략을 추천합니다.
 * saveSchemas, saveTables에서 행마다 MERGE 1번은 간단하지만 느릴 수 있습니다. 
 * 대량 동기화 시에는 TVP(Table-Valued Parameter) 또는 Bulk + MERGE로 개선합니다.. 
 * 우선은 정확성 위주로 두되, 규모 커지면 최적화하시길 권장합니다.
 * 
 *  🧪 실행 전 체크리스트
 *  1) mssql 연결 옵션 : Azure SQL은 encrypt: true 권장(이미 설정했다면 OK).
 *  2) 권한 : meta 스키마에 대한 CREATE, ALTER, INSERT, UPDATE 권한 필요.
 *  3) 트랜잭션 : Bulk + MERGE는 하나의 트랜잭션으로 묶어야 안정적입니다(위 코드 OK).
 *  4) 인덱스 : 조회 성능을 위해 meta.snowflake_schemas(database_name, schema_name) 등 보조 인덱스 추가 권장.
 *  5) 재실행 : DDL은 재실행 시 실패할 수 있으니 운영 DB에는 “존재 시 스킵”을 적용하세요.
 * 
 */

export class MetaRepo {
  constructor(private pool: sql.ConnectionPool, private account: string) {}
  
  /** ==========================================
   * 1) Databases : bulk + MERGE
   * ========================================== */
  async saveDatabases(dbs: Array<{
    name: string;
    createdOn?: string;
    droppedOn?: string | null;
    kind?: string | null;
    owner?: string | null;
    comment?: string | null;
    dataRetentionTimeInDays?: number | null;
    _raw: unknown;
  }>) {
    const table = new sql.Table('#db_stage'); // 임시 테이블
    table.create = true;   // 서버에 임시테이블 생성
    table.columns.add('account', sql.NVarChar(128), { nullable: false });
    table.columns.add('database_name', sql.NVarChar(255), { nullable: false });
    table.columns.add('created_on', sql.DateTime2(3), { nullable: true });
    table.columns.add('dropped_on', sql.DateTime2(3), { nullable: true });
    table.columns.add('kind', sql.NVarChar(50), { nullable: true });
    table.columns.add('owner', sql.NVarChar(255), { nullable: true });
    table.columns.add('comment', sql.NVarChar(4000), { nullable: true });
    table.columns.add('data_retention_time_in_days', sql.Int, { nullable: true });
    table.columns.add('payload_json', sql.NVarChar(sql.MAX), { nullable: false });

    for (const db of dbs) {
      table.rows.add(
        this.account,
        db.name,
        db.createdOn ? new Date(db.createdOn) : null,
        db.droppedOn ? new Date(db.droppedOn) : null,
        db.kind ?? null,
        db.owner ?? null,
        db.comment ?? null,
        db.dataRetentionTimeInDays ?? null,
        JSON.stringify(db._raw ?? db)
      );
    }

    const tx = new sql.Transaction(this.pool);
    await tx.begin();
    try {
      await new sql.Request(tx).bulk(table); // 올바를 bulk 호출

      await new sql.Request(tx).query(`
        MERGE meta.snowflake_databases AS T
        USING #db_stage AS S
          ON (T.account = S.account AND T.database_name = S.database_name)
        WHEN MATCHED THEN UPDATE SET
          T.created_on = S.created_on,
          T.dropped_on = S.dropped_on,
          T.kind = S.kind,
          T.owner = S.owner,
          T.comment = S.comment,
          T.data_retention_time_in_days = S.data_retention_time_in_days,
          T.payload_json = S.payload_json,
          T.fetched_at = SYSUTCDATETIME()
        WHEN NOT MATCHED THEN
          INSERT (account, database_name, created_on, dropped_on, kind, owner, comment, data_retention_time_in_days, payload_json, fetched_at)
          VALUES (S.account, S.database_name, S.created_on, S.dropped_on, S.kind, S.owner, S.comment, S.data_retention_time_in_days, S.payload_json, SYSUTCDATETIME());
      `);

      await tx.commit();
    } catch (e) {
      await tx.rollback();
      throw e;
    }
  }


  /** ==========================================
   * 2) Schema : 단건 MERGE (정확성 우선)
   * ========================================== */
  async saveSchemas(database: string, schemas: Array<{
    databaseName: string;
    name: string;
    createdOn?: string;
    droppedOn?: string | null;
    kind?: string | null;
    owner?: string | null;
    comment?: string | null;
    managedAccess?: boolean | null;
    dataRetentionTimeInDays?: number | null;
    _raw: unknown;
  }>) {
    const request = this.pool.request();
    for (const s of schemas) {
      await request
        .input('account', sql.NVarChar(128), this.account)
        .input('database_name', sql.NVarChar(255), database)
        .input('schema_name', sql.NVarChar(255), s.name)
        .input('created_on', sql.DateTime2(3), s.createdOn ? new Date(s.createdOn) : null)
        .input('dropped_on', sql.DateTime2(3), s.droppedOn ? new Date(s.droppedOn) : null)
        .input('kind', sql.NVarChar(50), s.kind ?? null)
        .input('owner', sql.NVarChar(255), s.owner ?? null)
        .input('comment', sql.NVarChar(4000), s.comment ?? null)
        .input('managed_access', sql.Bit, s.managedAccess ?? null)
        .input('data_retention_time_in_days', sql.Int, s.dataRetentionTimeInDays ?? null)
        .input('payload_json', sql.NVarChar(sql.MAX), JSON.stringify(s._raw ?? s))
        .query(`
          MERGE meta.snowflake_schemas AS T
          USING (SELECT @account AS account, @database_name AS database_name, @schema_name AS schema_name) AS S
            ON (T.account = S.account AND T.database_name = S.database_name AND T.schema_name = S.schema_name)
          WHEN MATCHED THEN UPDATE SET
            created_on = @created_on,
            dropped_on = @dropped_on,
            kind = @kind,
            owner = @owner,
            comment = @comment,
            managed_access = @managed_access,
            data_retention_time_in_days = @data_retention_time_in_days,
            payload_json = @payload_json,
            fetched_at = SYSUTCDATETIME()
          WHEN NOT MATCHED THEN
            INSERT (account, database_name, schema_name, created_on, dropped_on, kind, owner, comment, managed_access, data_retention_time_in_days, payload_json, fetched_at)
            VALUES (@account, @database_name, @schema_name, @created_on, @dropped_on, @kind, @owner, @comment, @managed_access, @data_retention_time_in_days, @payload_json, SYSUTCDATETIME());
        `);
    }
  }

  /** ==========================================
   * 3) Tables : 단건 MERGE (정확성 우선)
   * ========================================== */
  async saveTables(database: string, schema: string, tables: Array<{
    databaseName: string;
    schemaName: string;
    name: string;
    kind?: string | null;
    tableType?: string | null;
    createdOn?: string;
    rows?: number | null;
    bytes?: number | null;
    owner?: string | null;
    comment?: string | null;
    _raw: unknown;
  }>) {
    const request = this.pool.request();
    for (const t of tables) {
      await request
        .input('account', sql.NVarChar(128), this.account)
        .input('database_name', sql.NVarChar(255), database)
        .input('schema_name', sql.NVarChar(255), schema)
        .input('table_name', sql.NVarChar(255), t.name)
        .input('kind', sql.NVarChar(50), t.kind ?? null)
        .input('table_type', sql.NVarChar(50), t.tableType ?? null)
        .input('created_on', sql.DateTime2(3), t.createdOn ? new Date(t.createdOn) : null)
        .input('rows', sql.BigInt, t.rows ?? null)
        .input('bytes', sql.BigInt, t.bytes ?? null)
        .input('owner', sql.NVarChar(255), t.owner ?? null)
        .input('comment', sql.NVarChar(4000), t.comment ?? null)
        .input('payload_json', sql.NVarChar(sql.MAX), JSON.stringify(t._raw ?? t))
        .query(`
          MERGE meta.snowflake_tables AS T
          USING (SELECT @account AS account, @database_name AS database_name, @schema_name AS schema_name, @table_name AS table_name) AS S
            ON (T.account = S.account AND T.database_name = S.database_name AND T.schema_name = S.schema_name AND T.table_name = S.table_name)
          WHEN MATCHED THEN UPDATE SET
            kind = @kind,
            table_type = @table_type,
            created_on = @created_on,
            rows = @rows,
            bytes = @bytes,
            owner = @owner,
            comment = @comment,
            payload_json = @payload_json,
            fetched_at = SYSUTCDATETIME()
          WHEN NOT MATCHED THEN
            INSERT (account, database_name, schema_name, table_name, kind, table_type, created_on, rows, bytes, owner, comment, payload_json, fetched_at)
            VALUES (@account, @database_name, @schema_name, @table_name, @kind, @table_type, @created_on, @rows, @bytes, @owner, @comment, @payload_json, SYSUTCDATETIME());
        `);
    }
  }
}

/** 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
 * 
*/


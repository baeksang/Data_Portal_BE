
/** Azure SQL Database DDL for Snowflake metadata tables */

-- 아직 DB 구조를 설계 中
-- payload_json 에 원문을 보존하는 방법


CREATE SCHEMA meta AUTHORIZATION dbo;
GO

-- 1) 데이터베이스 메타
CREATE TABLE meta.snowflake_databases (
  id INT IDENTITY(1,1) PRIMARY KEY,
  account NVARCHAR(128) NOT NULL,
  database_name NVARCHAR(255) NOT NULL,
  created_on DATETIME2(3) NULL,
  dropped_on DATETIME2(3) NULL,
  kind NVARCHAR(50) NULL,
  owner NVARCHAR(255) NULL,
  comment NVARCHAR(4000) NULL,
  data_retention_time_in_days INT NULL,
  payload_json NVARCHAR(MAX) NOT NULL,
  fetched_at DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT UQ_sf_db UNIQUE (account, database_name)
);
GO

-- 2) 스키마 메타 (DB와 FK)
CREATE TABLE meta.snowflake_schemas (
  id INT IDENTITY(1,1) PRIMARY KEY,
  account NVARCHAR(128) NOT NULL,
  database_name NVARCHAR(255) NOT NULL,
  schema_name NVARCHAR(255) NOT NULL,
  created_on DATETIME2(3) NULL,
  dropped_on DATETIME2(3) NULL,
  kind NVARCHAR(50) NULL,
  owner NVARCHAR(255) NULL,
  comment NVARCHAR(4000) NULL,
  managed_access BIT NULL,
  data_retention_time_in_days INT NULL,
  payload_json NVARCHAR(MAX) NOT NULL,
  fetched_at DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT UQ_sf_schema UNIQUE (account, database_name, schema_name),
  CONSTRAINT FK_sf_schema_db FOREIGN KEY (account, database_name)
    REFERENCES meta.snowflake_databases (account, database_name)
    ON DELETE CASCADE
);
GO

-- 3) 테이블 메타 (스키마와 FK)
CREATE TABLE meta.snowflake_tables (
  id INT IDENTITY(1,1) PRIMARY KEY,
  account NVARCHAR(128) NOT NULL,
  database_name NVARCHAR(255) NOT NULL,
  schema_name NVARCHAR(255) NOT NULL,
  table_name NVARCHAR(255) NOT NULL,
  kind NVARCHAR(50) NULL,
  table_type NVARCHAR(50) NULL,
  created_on DATETIME2(3) NULL,
  rows BIGINT NULL,
  bytes BIGINT NULL,
  owner NVARCHAR(255) NULL,
  comment NVARCHAR(4000) NULL,
  payload_json NVARCHAR(MAX) NOT NULL,
  fetched_at DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT UQ_sf_table UNIQUE (account, database_name, schema_name, table_name),
  CONSTRAINT FK_sf_table_schema FOREIGN KEY (account, database_name, schema_name)
    REFERENCES meta.snowflake_schemas (account, database_name, schema_name)
    ON DELETE CASCADE
);
GO

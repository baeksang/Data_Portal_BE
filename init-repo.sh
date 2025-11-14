# #!/usr/bin/env bash
# set -euo pipefail

# PROJECT_NAME="data-portal-backend"
# DEFAULT_NODE="v20.12.2"

# echo "🔧 Initializing $PROJECT_NAME ..."

# # 1) .nvmrc
# if [ ! -f .nvmrc ]; then
#   echo "$DEFAULT_NODE" > .nvmrc
#   echo "✅ .nvmrc created ($DEFAULT_NODE)"
# fi

# # 2) .gitignore
# if [ ! -f .gitignore ]; then
#   cat <<'GI' > .gitignore
# node_modules
# dist
# .env
# .DS_Store
# GI
#   echo "✅ .gitignore created"
# fi

# # 3) .env.example
# if [ ! -f .env.example ]; then
#   cat <<'EE' > .env.example
# PORT=8080
# NODE_ENV=development
# LOG_LEVEL=info

# # Snowflake REST
# SNOWFLAKE_ACCOUNT=xy12345.ap-northeast-2
# SNOWFLAKE_REGION_HOST=xy12345.ap-northeast-2.snowflakecomputing.com

# # Auth (use one)
# OAUTH_ACCESS_TOKEN=
# SNOWFLAKE_PRIVATE_KEY_BASE64=
# SNOWFLAKE_KEY_FINGERPRINT=
# SNOWFLAKE_ISSUER=
# SNOWFLAKE_SUBJECT=

# # Azure SQL
# AZSQL_SERVER=your-sql-server.database.windows.net
# AZSQL_DB=yourdb
# AZSQL_USER=app_user
# AZSQL_PASSWORD=StrongPassword!
# AZSQL_ENCRYPT=true
# EE
#   echo "✅ .env.example created"
# fi

# # 4) README.md
# if [ ! -f README.md ]; then
#   cat <<'RD' > README.md
# # Data Portal Backend (Fastify + TypeScript)

# Snowflake REST API를 프록시하고, 스키마 메타를 Azure SQL에 저장하는 백엔드 서비스입니다.  
# Node 버전 관리는 **nvm**을 사용합니다.

# ## Stack
# - Node.js (nvm, **>=20**)
# - Fastify, TypeScript
# - AJV(검증), Swagger(OpenAPI), Pino(로깅)
# - Axios(외부호출), mssql(Azure SQL)

# ## Prerequisites
# - nvm 설치
# - SQL Server(Azure SQL) 접속 정보
# - Snowflake REST 인증 토큰(OAuth) 또는 Key Pair(JWT)

# ## Quick Start
# ```bash
# nvm use               # .nvmrc 적용
# cp .env.example .env  # 환경값 채우기
# npm install
# npm run dev           # http://localhost:8080/docs , /api/health

# ## NPM Scripts
# - npm run dev - 개발 서버(ts-node-dev)
# - npm run build - TypeScript 빌드(dist)
# - npm start - 빌드 결과 실행
# - npm run check- 타입체크만

# ## API (초기)
# - GET /api/health -헬스 체크
# - GET /docs - Swagger UI
## 
## 📁 프로젝트 전체 구조 

```bash
data-portal-backend/
│
├─ .env.example                # 환경 변수 템플릿
├─ .env                        # 실제 환경 변수 (개발용)
├─ .gitignore
├─ .nvmrc                      # nvm Node 버전 지정 (예: v20)
├─ package.json
├─ tsconfig.json
├─ setup-structure.sh          # 폴더 자동 생성 스크립트 (선택)
│
└─ src/
   ├─ server.ts                # 진입점 (Fastify 부트스트랩 및 서버 실행)
   ├─ app.ts                   # Fastify 인스턴스, 플러그인 로드, 라우트 등록
   │
   ├─ utils/                   # 유틸리티 및 환경 로드
   │   └─ env.ts               # dotenv + zod 환경 변수 검증
   │
   ├─ plugins/                 # Fastify 플러그인(=미들웨어 역할)
   │   ├─ ajv.ts               # JSON Schema 검증기 (Ajv)
   │   ├─ swagger.ts           # Swagger / OpenAPI 자동 문서화
   │   ├─ helmet.ts            # 보안 헤더 미들웨어
   │   ├─ cors.ts              # CORS 허용 설정
   │   ├─ rateLimit.ts         # 요청 레이트 리밋 설정
   │   ├─ sensible.ts          # 에러/유틸 공통 플러그인
   │   ├─ logger.ts            # Pino 로거 설정
   │   ├─ sql.ts               # Azure SQL 연결 풀 생성
   │   └─ axios.ts             # 외부 API 호출용 axios 인스턴스
   │
   ├─ services/                # 비즈니스 로직 계층
   │   ├─ snowflakeService.ts  # Snowflake REST API 호출 및 인증 관리
   │   ├─ metaRepo.ts          # Azure SQL 호출 (메타데이터 저장/업서트)
   │   └─ diffService.ts       # DB 버전/변경 비교 로직 (선택 구현)
   │
   ├─ routes/                  # Fastify 라우트 (엔드포인트)
   │   ├─ index.ts             # 모든 라우트 등록 (모듈 통합)
   │   ├─ health.ts            # /health (상태 체크)
   │   └─ snowflake/           # Snowflake 관련 엔드포인트 그룹
   │        ├─ databases.ts    # /api/snowflake/databases
   │        └─ schemas.ts      # /api/snowflake/schemas
   │
   └─ types/                   # (선택) 공용 타입 정의
       └─ index.d.ts

```
<br/> 

## 📦 루트 구성 설명

| 파일/폴더                   | 설명                                           |
| ----------------------- | -------------------------------------------- |
| `.nvmrc`                | Node 버전 명시 (`v20.12.2` 등). `nvm use` 시 자동 인식 |
| `.env` / `.env.example` | 환경변수 관리 (Snowflake, Azure SQL 연결정보 등)        |
| `setup-structure.sh`    | 위 구조를 한 번에 생성해주는 편의 스크립트                     |
| `package.json`          | NPM 스크립트, 라이브러리 의존성                          |
| `tsconfig.json`         | TypeScript 설정                                |
| `src/`                  | 실제 애플리케이션 코드 루트                              |
<br/> 

## 🧩 주요 모듈 간 관계

```bash
(server.ts)
   │
   ├─▶ (app.ts) ─▶ 등록된 플러그인(plugins/*)
   │               └─ logger / cors / helmet / swagger / sql / axios ...
   │
   ├─▶ (routes/*)
   │     ├─ snowflake/databases.ts
   │     │     ├─ services/snowflakeService.ts → Snowflake REST API 호출
   │     │     └─ services/metaRepo.ts → Azure SQL DB 저장
   │     └─ snowflake/schemas.ts → 동일 구조
   │
   └─▶ utils/env.ts → 환경 변수 로드 및 타입 검증

```
<br/> 

## 🧠 선택적으로 추가할 수 있는 폴더
| 폴더                 | 용도                                        |
| ------------------ | ----------------------------------------- |
| `src/controllers/` | 서비스보다 한 단계 위, 요청→응답 조정 로직을 분리할 때          |
| `src/jobs/`        | 배치 수집 스크립트(예: Snowflake DB diff 주기적 업데이트) |
| `src/tests/`       | Jest 등 테스트 코드                             |
| `src/config/`      | 공통 상수/설정파일 분리용                            |
<br/>


## 🚀 실행 요약
```bash
# Node 버전 지정
nvm use

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev

# Swagger 확인
http://localhost:8080/docs

```
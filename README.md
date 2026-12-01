# Astune

> 태어난 순간, 내 머리 위에서 가장 높이 빛나던 별은 무엇이었을까?

Astune은 출생 날짜·시간·장소로 **그 순간의 하늘을 실제로 계산**해 대표 별을 찾고, 그 별에 담긴 상징적 해석을 들려주는 풀스택 웹 서비스입니다.

**서비스:** [astune.vercel.app](https://astune.vercel.app)

<img src="docs/images/home.png" alt="Astune 메인 화면 — 출생 정보 입력과 대표 별 예시" width="100%">

## 화면

| 리딩 결과 | 오늘의 운세 |
| :---: | :---: |
| <img src="docs/images/reading-detail.png" alt="대표 별 Capella의 리딩 결과" width="420"> | <img src="docs/images/horoscope.png" alt="오늘의 운세 화면" width="420"><br><br>**모바일**<br><img src="docs/images/home-mobile.png" alt="모바일 메인 화면" width="200"> |

<sub>1995-05-05 15:00 서울 출생 기준으로 운영 서비스에서 캡처 (2026-12-01)</sub>

## 주요 기능

- **별 찾기** — 출생 시각과 위치로 지평선 위에서 가장 높이 뜬 밝은 별을 계산합니다. Hipparcos 성표 2,848개 별과 JPL DE421 천체력을 사용합니다.
- **개별 별 해석** — 기본 후보 93개 별마다 성향·연애·일·재물 등 5개 영역의 고유 해설과 4개 점수를 제공합니다.
- **88개 별자리 일러스트** — 대표 별이 속한 별자리의 한글·학명과 상징 일러스트를 보여줍니다.
- **그날의 하늘 보기** — 계산한 UTC 시각·좌표·HIP 번호로 [Stellarium Web](https://stellarium-web.org/)을 열어 실제 하늘을 확인할 수 있습니다.
- **위치 입력** — 나라별 도시 검색, 지도 선택, 좌표 기반 시간대 자동 추론, 직접 입력을 지원합니다.
- **정확한 시간 처리** — IANA 시간대와 서머타임 중복·누락 시각을 검증하고, 출생 시간을 모르면 현지 정오 기준 참고 리딩을 경고와 함께 제공합니다.
- **오늘의 운세** — 생년월일로 서양 12별자리를 판별해 한국 날짜 기준 운세를 보여줍니다. 외부 API나 LLM을 호출하지 않습니다.
- **계정** — Google 로그인으로 출생 프로필과 리딩을 저장하고 다시 볼 수 있습니다. 게스트는 저장 없이 전체 해석을 볼 수 있습니다.
- **관리자** — 해석 규칙을 초안 → 게시 → 보관 버전으로 관리하고 변경 내역을 감사 로그로 남깁니다. 이미 저장한 리딩은 저장 당시 결과를 그대로 유지합니다.

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 웹·사용자 API | Next.js 16, React 19, TypeScript, Zod, Leaflet, Luxon |
| 천문 계산 서버 | Python 3.11+, FastAPI, Skyfield, Pydantic, timezonefinder, uv |
| 인증·데이터 | Better Auth, Google OAuth, Prisma 6, SQLite(로컬), PostgreSQL(운영) |
| 배포·검증 | Vercel, Render, Neon, Docker, GitHub Actions, Node Test Runner, pytest, Gitleaks |

## 아키텍처

```
브라우저
   │
   ▼
Next.js (Vercel)  ── 입력 검증 · 인증 · 해석 엔진 · 저장 ──▶  PostgreSQL (Neon)
   │
   │  내부 인증된 HTTP
   ▼
FastAPI + Skyfield (Render)  ── 시간대 변환 · 별 위치 계산 · 도시 검색
```

- **천문 계산과 해석의 분리** — FastAPI는 "어떤 별이 어디에 있었는가"만 계산하고, Next.js가 그 결과에 해석 규칙을 적용합니다.
- **대표 별의 정의** — 설정한 최대 등급(기본 2.5) 이하이면서 지평선 위에 있는 별 중 고도가 가장 높은 별. 동률은 고도 → 밝기 → HIP 번호 순으로 결정합니다.
- **계산 정확도** — 성표의 J1991.25 기준 좌표에 고유운동과 시차를 반영해 겉보기 고도·방위각을 계산합니다.
- **성능** — 성표와 천체력을 서버 시작 시 미리 읽고 별 전체를 배열로 한 번에 계산합니다. 로컬 실측 미리보기 P95는 순차 약 33ms, 동시 4개 약 75ms입니다.

## 프로젝트 구조

```
├─ src/
│  ├─ app/                  # 페이지와 API 라우트 (/readings/preview, /horoscope, /account, /admin …)
│  ├─ components/           # 입력 폼, 리딩 카드, 운세, 계정, 관리자 UI
│  ├─ lib/astronomy/        # FastAPI 계산 서버 클라이언트, 별자리·스카이뷰 링크
│  ├─ lib/readings/         # 규칙 선택, 문구 생성, 점수, 93개 별 해설
│  ├─ lib/horoscope/        # 12별자리 판별과 오늘의 운세
│  └─ server/services/      # 미리보기·리딩 저장·규칙 게시 서비스
├─ astune-backend/          # FastAPI 천문 계산 서버
│  └─ app/astro/            # Skyfield 엔진, 성표 로딩, 시간대·서머타임 처리
├─ data/astro/              # 밝은 별 카탈로그(2,848개)와 메타데이터
├─ data/locations/          # 도시 사전
├─ prisma/                  # 스키마, 마이그레이션, seed
├─ tests/                   # TypeScript 단위·통합 테스트
├─ scripts/                 # API 계약 검사, 성능 측정, DB 이관 도구
└─ docs/                    # API·배포·인증 문서와 검증 기록
```

## 로컬에서 실행하기

### 준비물

- Node.js 24.x
- Python 3.11 이상
- [uv](https://docs.astral.sh/uv/)

### 설치

프로젝트 루트의 PowerShell에서 실행합니다.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
if (!(Test-Path astune-backend/.env)) { Copy-Item astune-backend/.env.example astune-backend/.env }
npm ci
npm run db:generate
npm run backend:sync
npm run backend:data
npm run db:migrate
npm run db:seed
```

`backend:data`는 최초 한 번 DE421 천체력 파일을 내려받고 검증합니다. 천체력 파일은 Git에 포함하지 않습니다.

### 실행

터미널 두 개에서 각각 실행합니다.

```powershell
npm run backend:dev
```

```powershell
npm run dev
```

| 주소 | 내용 |
| --- | --- |
| <http://127.0.0.1:3000> | 웹 서비스 |
| <http://127.0.0.1:3000/readings/preview> | 별 찾기 |
| <http://127.0.0.1:8000/docs> | FastAPI 문서 |

예시 입력 `1995-05-05 15:00, Asia/Seoul, 37.5665 / 126.978`은 **Capella (HIP 24608)**, 고도 약 81.6°를 반환합니다.

Google 로그인 없이도 게스트로 별 찾기와 운세를 이용할 수 있습니다. 로그인·저장 기능이 필요하면 [Google OAuth 설정](docs/google-login.md)을 참고하세요.

### 주요 환경 변수 (`.env`)

| 변수 | 설명 |
| --- | --- |
| `ASTUNE_ASTRO_API_URL` | FastAPI 주소. 기본 `http://127.0.0.1:8000` |
| `ASTUNE_RULE_SOURCE` | `builtin`(내장 규칙, DB 불필요) 또는 `database`(게시된 DB 규칙) |
| `DATABASE_URL` | 로컬 기본 `file:./dev.db`, 운영은 PostgreSQL |
| `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` | 로그인 사용 시 필요 (시크릿 32자 이상) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth 자격 증명. 비워 두면 게스트 전용 |
| `ADMIN_BOOTSTRAP_EMAIL` | 최초 관리자 계정 이메일 |

## API 예시

```http
POST /api/v1/readings/preview
Content-Type: application/json

{
  "name": "홍길동",
  "birthAtLocal": "1995-05-05T15:00:00",
  "timezone": "Asia/Seoul",
  "locationName": "Seoul",
  "latitude": 37.5665,
  "longitude": 126.978,
  "maxMagnitude": 2
}
```

응답은 `{ success, data, meta: { requestId } }` 형식이며 `data`에 대표 별(`zenithStar`), 해석(`interpretation`), 천문 계산 정보(`astronomyMeta`)가 담깁니다.

- 서머타임으로 같은 시각이 두 번 있으면 `dstFold: 0 | 1`을 지정해야 하며, 존재하지 않는 시각은 오류로 처리합니다.
- 출생 시간을 모르면 `birthTimeUnknown: true`와 날짜만 보낼 수 있습니다.
- 그 밖의 엔드포인트: 위치 검색 `/api/v1/locations/resolve`, 오늘의 운세 `/api/v1/horoscopes/daily`, 출생 프로필 `/api/v1/birth-profiles`, 리딩 저장 `/api/v1/readings`

전체 요청·응답·오류 코드는 [API 계약 문서](docs/api.md)에 있습니다.

## 테스트

```powershell
npm run typecheck
npm test
npm run backend:test
npm run build
```

- `npm run verify` — 위 검증을 한 번에 실행합니다.
- `npm run test:integration` — 실제 세션과 임시 DB로 저장·권한을 검증합니다.
- `npm run test:api` — 두 서버를 띄운 상태에서 실제 HTTP로 API 계약을 확인합니다.

GitHub Actions에서 테스트·빌드와 함께 `npm audit`, Gitleaks 보안 검사를 실행합니다. 자세한 내용은 [테스트 안내](tests/README.md)를 참고하세요.

## 배포

| 구성 | 플랫폼 |
| --- | --- |
| 웹·사용자 API | Vercel |
| 천문 계산 서버 | Render (Docker) |
| 데이터베이스 | Neon PostgreSQL |

Git 푸시로 자동 배포하지 않고 수동으로 배포합니다. 절차는 [배포 문서](docs/deployment.md)를 참고하세요.

## 문서

| 문서 | 내용 |
| --- | --- |
| [docs/api.md](docs/api.md) | Next.js·FastAPI API 계약과 오류 정책 |
| [docs/accounts-and-storage.md](docs/accounts-and-storage.md) | 계정·저장 구조, DB 이관과 롤백 |
| [docs/google-login.md](docs/google-login.md) | Google OAuth 설정 |
| [docs/deployment.md](docs/deployment.md) | 운영 배포와 재현 절차 |
| [data/astro/README.md](data/astro/README.md) | 별 카탈로그 출처와 재생성 방법 |
| [data/locations/README.md](data/locations/README.md) | 위치 데이터와 외부 검색 설정 |
| [docs/verification/](docs/verification/) | 기능별 검증 기록과 성능 측정 결과 |

## 데이터 출처

- 별 카탈로그: ESA Hipparcos Catalogue (Vmag ≤ 5.5, 2,848개)
- 천체력: NASA JPL DE421
- 지도 타일: © OpenStreetMap contributors
- 하늘 보기: Stellarium Web

해석과 운세 문구는 천문 계산 결과에 연결한 **상징적 해석**이며, 과학적 예측이 아닙니다.

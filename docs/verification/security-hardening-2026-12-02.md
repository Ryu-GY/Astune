# 전체 보안 강화 (2026-12-02)

## 변경

| 영역 | 이전 | 이후 |
| --- | --- | --- |
| 페이지 CSP | `base-uri`, `object-src`, `frame-ancestors`만 제한 | 요청마다 새 nonce를 쓰는 엄격한 CSP. 스크립트와 `<style>`은 nonce가 있어야 실행되고 `unsafe-inline`·`unsafe-eval`(운영)은 없음. 이미지·연결·폼 대상 제한 |
| API CSP | 페이지와 동일 | `default-src 'none'` — JSON 응답은 아무것도 불러오거나 실행할 수 없음 |
| 보안 헤더 | nosniff, DENY, Referrer-Policy | HSTS, Permissions-Policy(카메라·마이크·위치 등 차단), COOP·CORP same-origin 추가 |
| 관리자 페이지 | 화면은 누구에게나 내려가고 API만 차단 | 서버에서 먼저 확인: 게스트는 로그인으로, 관리자가 아니면 404 |
| 공개 API 남용 | 제한 없음 | IP별 분당 한도(미리보기 20, 위치 30, 운세 30, 관리자 60, 기타 120). 초과 시 429 `RATE_LIMITED` + `Retry-After` |
| 요청 크기 | 제한 없음 | JSON 본문 64KB. 초과 시 413 `PAYLOAD_TOO_LARGE` (Content-Length 없이 스트림으로 보내도 차단) |
| 계산 서버(FastAPI) | CORS가 쿠키·모든 메서드·모든 헤더 허용 | CORS는 설정된 출처에만, 쿠키 없이 GET/POST만. 보안 헤더와 64KB 본문 제한 추가 |

## 설계 메모

- nonce CSP는 페이지가 요청마다 렌더링되어야 하므로 루트 레이아웃에서 `connection()`을 호출해 모든 페이지를 동적 렌더링으로 바꿨다. 정적 캐시 대신 매 요청 렌더링이 일어난다.
- `style-src-attr 'unsafe-inline'`은 서버 렌더링된 React `style` 속성과 Leaflet을 위해 남겼다. 속성은 스크립트를 실행할 수 없고, `<style>` 요소는 nonce가 필요하다.
- `upgrade-insecure-requests`는 HTTPS로 들어온 요청에만 붙인다. 로컬 `http://127.0.0.1`에서 운영 빌드를 실행해도 동작한다.
- 요청 한도는 인스턴스 메모리에 기록한다. 서버리스에서는 인스턴스마다 따로 세므로 정확한 전역 한도가 아니라 한 클라이언트의 연속 요청을 막는 용도다. 프록시가 준 클라이언트 IP가 없는 요청(로컬 도구, 테스트)은 세지 않는다.
- 공유 오류 계약(`data/contracts/error-policy.json`)에 `RATE_LIMITED`, `PAYLOAD_TOO_LARGE`를 추가했다.

## 검증

- TypeScript 테스트 84개 통과(새 보안 테스트 11개 포함), 타입 검사·운영 빌드 통과.
- Python 테스트 130개 통과(새 보안 미들웨어 테스트 4개 포함).
- 로컬 운영 빌드 + 계산 서버 실제 실행:
  - 모든 `<script>`에 요청별 nonce가 붙고 CSP·HSTS·Permissions-Policy·COOP·CORP 헤더 확인.
  - 브라우저에서 메인 → 지도 열기(타일 12/12 로드) → 서울 검색 → 별 찾기(Capella, 별자리 그림) → 오늘의 운세(황소자리)까지 콘솔 오류·CSP 위반 없음.
  - 게스트가 `/admin/rule-versions` 접근 시 `/login?next=/admin/rule-versions`로 이동, 관리자 화면 미노출.
  - 같은 IP로 운세 API 31회 요청 시 31번째에 429와 `Retry-After: 59`. 70KB 본문은 413.
- 실제 Google 로그인 후 흐름(저장·관리자 화면)은 이번 검증에 포함하지 않았다.

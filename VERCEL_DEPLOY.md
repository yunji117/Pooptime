# Pooptime Vercel 통합 배포

이 저장소는 Vercel 프로젝트 **한 개**로 프런트엔드와 백엔드를 함께 배포하도록 구성되어 있습니다.

- React/Vite 프런트엔드: `/`
- Express API: `/api/*`
- 세션 저장소: Neon PostgreSQL의 `user_sessions` 테이블(최초 요청 시 자동 생성)

## 1. Vercel 프로젝트 생성

1. Vercel에서 `Add New > Project`를 선택합니다.
2. 이 Git 저장소를 Import합니다.
3. **Root Directory는 저장소 루트(`.`) 그대로 둡니다.** `client`나 `server`를 선택하지 않습니다.
4. `vercel.json`이 Build Command와 Output Directory를 지정하므로 별도로 덮어쓰지 않습니다.
5. 아래 환경변수를 입력하고 Deploy를 실행합니다.

## 2. Environment Variables

Vercel의 `Project > Settings > Environment Variables`에 등록합니다.

### 필수

| 이름 | 값 |
| --- | --- |
| `DB_URL` | Neon의 **pooled** PostgreSQL connection string |
| `SECRETKEY` | 세션 서명용 무작위 문자열. `openssl rand -hex 64`로 생성 |

### 이메일 인증 및 문의 기능

| 이름 | 값 |
| --- | --- |
| `EMAIL_ID` | 메일 발송용 Gmail 주소 |
| `EMAIL_PW` | 해당 계정의 Google 앱 비밀번호 |
| `SUPPORT_ADMIN_EMAIL` | 사용자 문의를 받을 관리자 이메일 |

### Google 간편 로그인

| 이름 | 값 |
| --- | --- |
| `GOOGLE_CLIENT_ID` | Google OAuth 웹 클라이언트 ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 클라이언트 보안 비밀번호 |

### 네이버 간편 로그인

| 이름 | 값 |
| --- | --- |
| `NAVER_CLIENT_ID` | 네이버 애플리케이션 Client ID |
| `NAVER_CLIENT_SECRET` | 네이버 애플리케이션 Client Secret |

### 카카오 간편 로그인

| 이름 | 값 |
| --- | --- |
| `KAKAO_REST_API_KEY` | 카카오 앱의 REST API 키 |
| `KAKAO_CLIENT_SECRET` | 카카오 보안에서 Client Secret을 활성화한 경우만 입력 |

### 선택 사항

| 이름 | 값 |
| --- | --- |
| `APP_URL` | 커스텀 도메인을 연결한 경우 `https://example.com` 형식으로 입력 |

`APP_URL`을 입력하지 않으면 Vercel의 `VERCEL_PROJECT_PRODUCTION_URL`을 자동 사용합니다. `SERVERPORT`, `CLIENT_URL`, `SERVER_URL`, `VITE_API_URL`은 통합 배포에서 필요하지 않습니다.

## 3. OAuth 공급자에 등록할 주소

배포 도메인이 `https://pooptime.vercel.app`이라면 다음과 같이 등록합니다.

### Google

- 승인된 JavaScript 원본: `https://pooptime.vercel.app`
- 승인된 리디렉션 URI: `https://pooptime.vercel.app/api/oauth/google/callback`

### 네이버

- 서비스 URL: `https://pooptime.vercel.app`
- Callback URL: `https://pooptime.vercel.app/api/oauth/naver/callback`

### 카카오

- 사이트 도메인: `https://pooptime.vercel.app`
- Redirect URI: `https://pooptime.vercel.app/api/oauth/kakao/callback`

커스텀 도메인을 사용하면 위 주소의 도메인을 커스텀 도메인으로 교체하고 `APP_URL`에도 동일한 주소를 입력합니다.

## 4. 배포 후 확인

다음 경로를 순서대로 확인합니다.

1. `/` 로그인 페이지
2. `/api` 응답이 `Hello World`인지 확인
3. 일반 로그인 후 새로고침해도 로그인 유지 여부 확인
4. `/Quiz` 퀴즈 조회
5. `/Community` 게시글과 댓글 조회
6. Google, 네이버, 카카오 로그인 콜백 확인
7. 이메일 인증 발송 확인

환경변수를 변경하면 기존 배포에는 적용되지 않으므로 Vercel에서 Redeploy해야 합니다.

## 5. 로컬 개발

백엔드:

```bash
cd server
npm start
```

프런트엔드:

```bash
cd client
npm run dev
```

로컬에서는 Vite가 `/api/*` 요청을 `http://localhost:8080/*`로 자동 프록시합니다.

# 프로젝트 공통 작업 규칙

## 목표와 적용 범위
- 이 파일은 프로젝트 전체에 적용하는 공통 지침이다. 예약 서비스의 기능과 화면, 데이터 구조는 PRD.md를 따른다.
- 기본 서비스는 시간대별 서비스 예약이다. 업종이 정해지기 전에는 서비스·담당자·운영시간을 설정으로 관리한다.
- 문서와 사용자 화면의 기본 언어는 한국어, 시간대는 Asia/Seoul이다.

## 소스 구조
```text
/
  index.html
  AGENTS.md
  PRD.md
  html/                   # index.html을 제외한 모든 HTML
  css/                    # 모든 CSS
  js/                     # 모든 JavaScript
    firebase-config.js    # 환경 설정 로더
    firebase-client.js    # Firebase 초기화
  assets/                 # 이미지, 아이콘 등
  firebase.json
  database.rules.json
  .firebaserc.example
  .env.example
  .gitignore
  vercel.json
  README.md
```
- 루트에는 index.html만 HTML로 둔다. 추가 HTML은 반드시 html/에 둔다.
- 스타일과 스크립트는 각각 css/, js/에 분리한다. 인라인 스타일과 이벤트 핸들러는 지양한다.
- 루트와 하위 화면 사이의 상대 경로를 검증하고, 파일명은 소문자 kebab-case를 사용한다.
- 위 트리는 구현 시 갖출 목표 구조다. 존재하지 않는 설정이나 연동을 완료했다고 보고하지 않는다.

## 구현 원칙
- 모바일 우선 반응형 화면, 키보드 접근성, 폼 레이블, 로딩·빈 목록·오류·재시도 상태를 구현한다.
- 모든 HTML에 viewport 메타 태그를 적용한다. 모바일·태블릿·데스크톱에서 회원 화면과 관리자 화면 모두 사용할 수 있어야 한다.
- 360px, 768px, 1280px 화면 너비에서 검수한다. 페이지 전체의 가로 넘침을 방지하고, 큰 표는 별도 스크롤 영역 또는 카드 목록으로 제공한다.
- 모바일 메뉴, 예약 달력, 시간 선택, 입력 폼, 대시보드 차트를 화면 크기에 맞게 배치한다. 터치 버튼은 최소 44×44 CSS px의 조작 영역을 확보한다.
- 회원 인증은 Firebase Authentication, 업무 데이터는 Firebase Realtime Database를 사용한다. Firestore로 임의 변경하지 않는다.
- Realtime Database에는 SQL 테이블 대신 JSON 경로를 사용한다. PRD의 테이블은 논리적 데이터 집합을 뜻한다.
- 예약 충돌·정원·예약 가능 시간·취소 기한 검증은 신뢰 가능한 서버에서 수행한다. 화면 검증만으로 예약을 확정하지 않는다.
- 서버 처리가 필요한 코드는 js/server/에 두고 Vercel 함수 라우팅 등 실행 방식을 구현 단계에서 결정한다. 비밀 키가 클라이언트 번들에 포함되지 않도록 분리한다.
- 관리자 권한은 신뢰 가능한 환경에서 설정한 Auth custom claims로 판별한다. 사용자가 수정 가능한 프로필 role을 권한 근거로 쓰지 않는다.
- 개인정보 수집을 최소화하고 다른 회원의 예약·연락처가 노출되지 않도록 한다.

## 작업 및 배포 순서
1. PRD 기준 화면과 소스코드를 완성하고 테스트 데이터를 이용해 검증한다.
2. 개발용 Firebase 프로젝트에서 Authentication과 Realtime Database를 활성화하고 실제 databaseURL을 설정한다.
3. 환경 변수, 데이터 규칙, 인덱스, Emulator 테스트, 실제 개발 프로젝트 연동까지 검증한다.
4. 전체 연동 검증 후 비밀정보와 테스트 개인정보를 제외하고 GitHub에 업로드한다.
5. GitHub 저장소를 Vercel에 연결하고 Preview/Production 환경 변수를 각각 설정한다.
6. Vercel 도메인을 Firebase Auth 승인 도메인에 등록하고 운영 환경에서 인증·예약·취소·권한을 다시 검증한다.
- 사용자의 지속적인 요청에 따라 이후 작업은 검증 후 커밋하고 GitHub origin/main에 함께 업로드한다. 업로드 결과와 커밋을 보고하며, 실패하면 원인을 알린다.
- 운영 배포는 별도 요청 시 수행한다. GitHub와 연결된 배포 서비스의 자동 배포는 업로드에 따라 실행될 수 있다.

## 준비해야 할 설정
- .env.example에는 필요한 변수 이름과 설명만 기록한다. 정적 HTML에서 process.env가 직접 작동한다고 가정하지 말고 빌드 시 공개 설정을 생성하는 방식을 문서화한다.
- 공개 Firebase 웹 설정: API key, authDomain, databaseURL, projectId, appId. 공개 설정은 접근 제어 수단이 아니므로 데이터 규칙을 반드시 적용한다.
- 서버 전용: Firebase Admin 서비스 계정 등 인증 정보. Vercel 비밀 환경 변수로 관리하며 Git·브라우저·로그에 넣지 않는다.
- .gitignore에 .env 및 환경별 비밀 파일, 서비스 계정 JSON, node_modules, 로컬 로그를 제외한다. .env.example은 추적한다.
- database.rules.json은 기본 거부에서 시작해 본인 데이터·관리자 권한·필드 유효성·쿼리 인덱스를 명시한다. 공개 전체 읽기/쓰기를 금지한다.
- firebase.json에는 Realtime Database 규칙과 Emulator 설정을, vercel.json에는 실제 빌드와 라우팅 방식에 맞는 설정을 작성한다.
- README에는 로컬 실행, 환경 변수, Emulator, Firebase 설정, 관리자 최초 부여, GitHub 업로드, Vercel 배포, 롤백 순서를 기록한다.

## 완료 판정
- 회원 가입/로그인, 예약 생성·조회·변경·취소, 관리자 일정·예약 관리가 실제 개발 DB에서 동작한다.
- 동시 예약 시 정원을 초과하지 않으며 중복 제출은 멱등 처리한다.
- 비로그인 접근, 타인 데이터 접근, 권한 위조, 취소 기한 위반을 거부하는지 검증한다.
- 모바일 화면과 모든 페이지 링크·리소스 경로를 확인한다.
- 검증 결과와 미완료 설정을 기록하고, 실제 확인한 범위만 완료로 표시한다.

# 실시간 투표 시스템 (Voting App)

실시간 투표를 위한 웹 애플리케이션입니다. 강사는 투표를 생성하고 결과를 실시간으로 확인할 수 있으며, 학생들은 QR 코드나 URL을 통해 쉽게 접속하여 투표할 수 있습니다.

## 주요 기능

### 강사 기능
- **투표 생성**: 제목, 선택지(최대 10개), 최대 투표 수 설정
- **실시간 결과 확인**: Socket.io를 통한 실시간 업데이트
- **QR 코드 생성**: 학생들이 스캔하여 쉽게 접속
- **접었다 펼치는 결과 뷰**: 초기에는 결과를 숨기고, 클릭하여 표시

### 학생 기능
- **간편한 투표**: QR 코드 스캔 또는 URL 접속
- **다중 선택**: 강사가 설정한 범위 내에서 여러 항목 선택 가능
- **중복 투표 방지**: IP + 사용자 ID 기반 중복 방지
- **투표 완료 확인**: 투표 후 완료 페이지 표시

## 기술 스택

### Frontend
- **React 18** - UI 라이브러리
- **TypeScript** - 타입 안정성
- **Styled Components** - CSS-in-JS 스타일링
- **React Router** - 페이지 라우팅
- **Socket.io Client** - 실시간 통신
- **QRCode.react** - QR 코드 생성
- **Vite** - 빌드 도구 및 개발 서버

### Backend
- **Node.js** - 런타임 환경
- **Express** - 웹 프레임워크
- **Socket.io** - 실시간 양방향 통신
- **CORS** - Cross-Origin 리소스 공유
- **UUID** - 고유 ID 생성

## 프로젝트 구조

```
voting-app/
├── server/
│   └── index.js              # Express + Socket.io 서버
├── src/
│   ├── components/           # 재사용 가능한 컴포넌트
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── OptionCard.tsx
│   ├── pages/                # 페이지 컴포넌트
│   │   ├── InstructorCreatePage.tsx    # 투표 생성 페이지
│   │   ├── InstructorResultsPage.tsx   # 결과 확인 페이지
│   │   ├── StudentVotePage.tsx         # 학생 투표 페이지
│   │   └── StudentDonePage.tsx         # 투표 완료 페이지
│   ├── styles/
│   │   └── GlobalStyle.ts    # 전역 스타일
│   ├── types/
│   │   └── index.ts          # TypeScript 타입 정의
│   ├── socket.ts             # Socket.io 클라이언트 설정
│   ├── App.tsx               # 메인 앱 컴포넌트
│   └── main.tsx              # 앱 진입점
├── vite.config.ts            # Vite 설정
├── tsconfig.json             # TypeScript 설정
├── package.json              # 프로젝트 메타데이터
└── README.md                 # 이 파일
```

## 설치 및 실행

### 사전 요구사항
- Node.js 18 이상
- npm 또는 yarn

### 설치

```bash
# 저장소 클론 (또는 다운로드)
cd voting-app

# 의존성 설치
npm install
```

### 개발 모드 실행

```bash
# 프론트엔드 + 백엔드 동시 실행
npm run dev
```

개별 실행:
```bash
# 백엔드만 실행 (포트 3001)
npm run server

# 프론트엔드만 실행 (포트 3000)
npm run client
```

### 프로덕션 빌드

```bash
# 빌드
npm run build

# 빌드된 앱 미리보기
npm run preview
```

## 접속 방법

### 로컬 접속
- 강사 페이지 (투표 생성): http://localhost:3000/
- 결과 페이지: http://localhost:3000/results
- 학생 투표 페이지: http://localhost:3000/vote

### 네트워크 접속 (같은 Wi-Fi)
1. 서버를 실행한 컴퓨터의 IP 주소 확인 (예: 192.168.1.100)
2. 같은 네트워크의 다른 기기에서 접속:
   - http://192.168.1.100:3000/vote

## 네트워크 설정 (중요!)

같은 네트워크의 다른 기기에서 접속하려면 Windows 방화벽 설정이 필요합니다.

### Windows 방화벽 설정

**방법 1: Node.js 프로그램 허용 (권장)**

1. Windows 검색 → "방화벽을 통해 앱 허용" 실행
2. "설정 변경" 클릭 (관리자 권한 필요)
3. "다른 앱 허용..." 클릭
4. "찾아보기" → `C:\Program Files\nodejs\node.exe` 선택
5. "네트워크 종류..." → **개인 및 공용 모두 체크**
6. "추가" 클릭

**방법 2: PowerShell 명령어 (관리자 권한)**

```powershell
# Node.js 허용
netsh advfirewall firewall add rule name="Node.js Server" dir=in action=allow program="C:\Program Files\nodejs\node.exe" enable=yes profile=any

# 포트 직접 허용 (선택사항)
netsh advfirewall firewall add rule name="Vote App 3000" dir=in action=allow protocol=TCP localport=3000 profile=any enable=yes
netsh advfirewall firewall add rule name="Vote App 3001" dir=in action=allow protocol=TCP localport=3001 profile=any enable=yes
```

## 사용 방법

### 1. 투표 생성 (강사)
1. 브라우저에서 http://localhost:3000/ 접속
2. 투표 제목 입력
3. 선택지 추가 (2~10개)
4. 최대 투표 수 설정 (1 ~ 선택지 수)
5. "투표 시작" 버튼 클릭

### 2. 학생 투표
1. QR 코드 스캔 또는 URL 접속
2. 이름 입력
3. 선택지 선택 (최대 투표 수만큼)
4. "투표하기" 버튼 클릭

### 3. 결과 확인 (강사)
1. http://localhost:3000/results 접속
2. "실시간 결과" 헤더 클릭하여 펼치기
3. 실시간으로 업데이트되는 투표 결과 확인

## API 및 Socket 이벤트

### Socket.io 이벤트

#### 클라이언트 → 서버

| 이벤트 | 파라미터 | 설명 |
|--------|----------|------|
| `create_poll` | `{ title, options, maxVotes }` | 새 투표 생성 |
| `get_poll` | - | 현재 투표 데이터 요청 |
| `vote` | `{ voterId, optionIds }` | 투표 제출 |

#### 서버 → 클라이언트

| 이벤트 | 파라미터 | 설명 |
|--------|----------|------|
| `poll_created` | `{ pollId, success }` | 투표 생성 완료 |
| `poll_update` | `{ poll }` | 투표 데이터 업데이트 (실시간) |
| `poll_data` | `{ poll }` | 요청한 투표 데이터 |
| `vote_success` | `{ success }` | 투표 성공 |
| `vote_error` | `{ message }` | 투표 실패 (중복, 유효성 오류 등) |
| `error` | `{ message }` | 일반 에러 |

### 데이터 구조

```typescript
interface Poll {
  id: string;
  title: string;
  maxVotes: number;
  options: Option[];
  votedFingerprints: string[];
  createdAt: string;
  serverIP: string;
}

interface Option {
  id: string;
  text: string;
  votes: number;
}
```

## 보안 기능

- **중복 투표 방지**: IP 주소 + 사용자 ID 기반 핑거프린트
- **입력 유효성 검사**: 서버 측 검증
- **CORS 설정**: 모든 출처 허용 (교실 환경에 최적화)

## 트러블슈팅

### 다른 컴퓨터에서 접속이 안될 때

1. **방화벽 확인**: Node.js가 방화벽에서 허용되었는지 확인
2. **네트워크 확인**: 같은 Wi-Fi 네트워크에 연결되어 있는지 확인
3. **IP 주소 확인**: 서버 실행 시 표시되는 IP 주소가 정확한지 확인
4. **포트 확인**: 3000, 3001 포트가 다른 프로그램에서 사용 중이지 않은지 확인

### 테스트 방법

로컬 컴퓨터에서:
```bash
# 서버 응답 확인
curl http://localhost:3000

# 네트워크 접속 확인
curl http://[자신의IP]:3000
```

다른 컴퓨터에서:
```bash
# Ping 테스트
ping [서버IP]

# 포트 접근 테스트 (PowerShell)
Test-NetConnection -ComputerName [서버IP] -Port 3000
```

## 라이선스

MIT

## 기여

버그 리포트나 기능 제안은 Issues에 등록해주세요.

---

**개발 환경**: Windows 11, Node.js 22.x
**테스트 완료**: 로컬 네트워크 환경에서 다중 기기 접속 확인

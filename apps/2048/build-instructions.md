# Build 서브에이전트 지침: 2048 게임

## 역할
승인된 계획서(`spec.md`)대로 2048 웹앱을 **구현**한다. 검증(Review)은 다른 에이전트가 하므로, 구현 후 자체 점검만 간단히 한다.

## 먼저 읽을 것
- `C:\Users\SonJiEun\Desktop\Claude_Exam\My_Blog\apps\2048\spec.md` (전체. 특히 3·4·5·6장)
- `C:\Users\SonJiEun\Desktop\Claude_Exam\My_Blog\CLAUDE.md` (웹앱 규칙)

## 수정 가능한 범위 (이것만)
- 생성: `C:\Users\SonJiEun\Desktop\Claude_Exam\My_Blog\apps\2048\index.html`, `style.css`, `game.js`, `ui.js`
- 그 외 모든 파일(블로그의 index.html, css/, js/, posts/, spec.md 등)은 **읽기만** 한다. 수정·삭제 금지.
- git 명령 실행 금지(커밋은 하지 않는다).

## 사용자가 승인하며 바꾼 점 (중요)
UI 디자인은 **빈티지 스타일**이다. spec.md 5장의 "디자인 방향: 빈티지"를 따른다. 블로그의 아방가르드 스타일(굵은 검정 테두리, 하드 섀도, 형광 포인트)을 쓰지 말 것.

## 요구 사항 요약
- HTML/CSS/JS(ES modules)만. 프레임워크 금지. 외부 라이브러리 최소화(CDN 허용, 가능하면 안 쓴다).
- `game.js`는 DOM·localStorage에 접근하지 않는 순수 로직(함수는 `export`). `ui.js`가 import.
- 방향키 + 스와이프(`touch-action: none`), 현재/최고 점수(`localStorage`, try/catch), 새 게임, 승리(계속하기), 게임 오버.
- 다크모드(`prefers-color-scheme` 기본 + 헤더 토글은 필수 아님이나, 있으면 `localStorage`로 저장), `prefers-reduced-motion` 존중.
- 모바일 360px에서 가로 스크롤 없음, 터치 타깃 44px 이상. 접근성(aria-live, aria-label, 포커스 표시).
- `index.html`에는 `lang="ko"`, viewport 메타, 첫 화면 깜빡임 방지용 테마 인라인 스크립트.
- 블로그로 돌아가는 링크("← 블로그로")를 `../../index.html`로 작게 넣는다.
- `index.html`의 `<script type="module" src="ui.js">`로 로드. 상대 경로만 사용(GitHub Pages 하위 경로에서도 동작해야 함).

## 완료 기준
- spec.md 6장 체크리스트 1~10을 구현했다.
- 한 줄 밀기 예시 `[2,2,2,2]→[4,4,0,0]`, `[2,2,4,0]→[4,4,0,0]`, `[4,2,2,0]→[4,4,0,0]`, `[2,0,0,2]→[4,0,0,0]`가 코드상 맞게 동작하도록 작성했다.

## 끝나면
만든 파일 목록과, 구현하면서 spec에서 벗어났거나 불확실한 점을 짧게 보고한다. 테스트하지 못한 것은 한 것처럼 쓰지 말고 "확인 못 함"이라고 쓴다.

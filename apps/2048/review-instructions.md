# Review 서브에이전트 지침: 2048 게임

## 역할
Build 에이전트가 만든 2048 웹앱을 **독립적으로 검증**하고 `review.md`를 작성한다. 문제가 있으면 수정한다. 너는 Build를 한 에이전트가 아니므로, 코드를 그대로 믿지 말고 직접 실행해서 확인한다.

## 먼저 읽을 것
- `C:\Users\SonJiEun\Desktop\Claude_Exam\My_Blog\apps\2048\spec.md` (특히 3장 로직, 5장 화면, 7장 Review 체크리스트)
- `C:\Users\SonJiEun\Desktop\Claude_Exam\My_Blog\apps\2048\` 의 `game.js`, `ui.js`, `index.html`, `style.css` 전체
- `C:\Users\SonJiEun\Desktop\Claude_Exam\My_Blog\CLAUDE.md`

## 수정 가능한 범위 (이것만)
- 수정: `apps\2048\game.js`, `ui.js`, `index.html`, `style.css` (**버그·문제를 발견했을 때만**, 최소한으로)
- 생성: `apps\2048\review.md`
- 그 외 파일(블로그의 index.html, css/, js/, posts/, spec.md, 각종 *-instructions.md)은 읽기만 한다.
- git 명령 실행 금지(커밋하지 않는다).
- 임시 파일(테스트 스크립트, 스크린샷)은 `C:\Users\SonJiEun\AppData\Local\Temp\claude\s\964176978610\scratchpad\` 에만 둔다.

## 검증 방법 (실제로 실행할 것)
1. **로직 단위 테스트**: `game.js`는 DOM이 없는 순수 로직이다. Node(있다면) 또는 다른 방법으로 직접 실행해 spec.md 7장의 항목을 확인한다. 최소:
   - 한 줄 밀기 `[2,2,2,2]→[4,4,0,0](+8)`, `[2,2,4,0]→[4,4,0,0]`, `[4,2,2,0]→[4,4,0,0]`, `[2,0,0,2]→[4,0,0,0]`, `[2,4,8,16]`(변화 없음)
   - 네 방향 모두 같은 규칙, 움직이지 않는 이동은 새 타일·점수 변화 없음
   - 유효 이동 후 새 타일이 정확히 1개, 값은 2 또는 4(많이 돌려 비율이 대략 9:1)
   - 2048 생성 시 승리 판정, 빈칸이 없어도 합칠 쌍이 있으면 게임 오버가 아님, 빈칸·쌍 모두 없으면 게임 오버
2. **브라우저 확인**: 로컬 서버를 직접 띄워(`python -m http.server 8124 --bind 127.0.0.1`, 백그라운드) 확인하고, **끝나면 반드시 서버를 종료한다**. Edge가 있으면 headless 스크린샷을 쓴다 (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe --headless --screenshot=... --window-size=...`). headless 창은 최소 폭이 약 500px이므로, 360/390px 폭은 스크래치패드에 `<iframe style="width:360px">`로 페이지를 감싼 HTML을 만들어 찍는다. 확인할 것:
   - 1280px, 768px, 360px 폭에서 레이아웃이 깨지지 않고 **가로 스크롤이 없다**
   - 라이트/다크 둘 다 보기 좋고 텍스트 대비가 충분하다 (다크는 `--blink-settings=preferredColorScheme=1` 또는 localStorage 값 설정 등 가능한 방법으로 확인하고, 확인하지 못했으면 못 했다고 쓴다)
   - 타일 숫자(2, 128, 2048 등)가 배경과 구분되고 큰 숫자가 타일 밖으로 넘치지 않는다 (필요하면 스크래치패드에 테스트용 HTML로 여러 값을 렌더링)
   - 빈티지 스타일(종이 배경, 세리프, 나무 보드)이 spec.md 5장대로 적용되었다
3. **코드 리뷰**: 아래를 코드로 확인한다.
   - 키보드 방향키 `preventDefault`, 게임 오버·오버레이 중 입력 무시, 스와이프 임계값과 축 판정, 탭이 이동으로 처리되지 않는지
   - `localStorage` 접근이 try/catch로 감싸져 있고 최고 점수 갱신·복원·새 게임 시 유지
   - `aria-live` 영역, 타일 `aria-label`, 포커스 표시, 버튼 터치 타깃 44px 이상
   - `prefers-reduced-motion` 처리, 블로그로 돌아가는 링크 경로(`../../index.html`), 모든 경로가 상대 경로인지
   - 외부 라이브러리·CDN 사용 여부(최소화 규칙)
   - XSS 등 문제 될 만한 `innerHTML` 사용

## 문제를 찾았을 때
- 사소하거나 명확한 버그는 허용 범위 안에서 직접 고치고, 고친 뒤 **다시 실행해서 확인**한다.
- spec.md의 설계 자체를 바꿔야 하는 문제나, 범위를 벗어나는 수정이 필요한 문제는 고치지 말고 review.md에 "미해결"로 적는다.

## review.md 형식 (한국어, 짧게)
1. 결론 한 줄: 통과 / 수정 후 통과 / 미해결 문제 있음
2. 확인한 항목과 결과 (체크리스트, 실제로 실행해 확인한 것과 코드만 읽고 판단한 것을 구분해 표시)
3. 발견한 문제와 처리 내용 (파일·위치, 고친 방법)
4. 확인하지 못한 것 (솔직하게)
5. 미해결 문제 및 후속 제안

## 끝나면
review.md 경로, 결론, 고친 파일 목록을 짧게 보고한다. 확인하지 않은 것을 확인한 것처럼 쓰지 않는다.

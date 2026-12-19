# My_Blog

마크다운(`.md`) 파일을 읽어 블로그 웹사이트로 렌더링하는 정적 블로그 프로젝트입니다.

## 1. 프로젝트 개요
- `posts/` 폴더의 마크다운 글을 브라우저에서 불러와 HTML로 변환해 보여준다.
- 서버 코드, 프레임워크, 빌드 도구 없이 **순수 HTML / CSS / JavaScript**만 사용한다.
- 목표: 깔끔하고 모던하며 읽기 좋은 디자인, 다크모드, 모바일 대응.

## 2. 기술 제약
- 프레임워크(React, Vue 등), 번들러(Webpack, Vite 등), CSS 프레임워크(Tailwind, Bootstrap 등) **사용 금지**.
- JavaScript는 ES modules(`<script type="module">`)를 사용한다.
- 의존성은 최소화한다. 마크다운 파서는 직접 구현(`js/markdown.js`)을 기본으로 하되,
  외부 라이브러리(예: marked)가 꼭 필요하면 **사용 전 사용자에게 확인**하고 이유를 이 문서에 기록한다.
- npm/node 의존 없이 동작해야 한다.

## 3. 폴더 구조
```
My_Blog/
├─ index.html        # 글 목록 페이지
├─ post.html         # 글 상세 페이지 (?slug=파일명)
├─ css/
│  └─ style.css      # 디자인 토큰(CSS 변수), 라이트/다크 테마, 반응형
├─ js/
│  ├─ app.js         # 목록/상세 페이지 로직
│  ├─ markdown.js    # 마크다운 → HTML 변환
│  └─ theme.js       # 다크모드 토글
├─ posts/
│  ├─ index.json     # 글 메타데이터 목록
│  └─ *.md           # 블로그 글
└─ CLAUDE.md
```
구조를 바꿀 때는 이 섹션도 함께 갱신한다.

## 4. 콘텐츠 규칙
- 글은 `posts/슬러그.md`로 저장하며, 파일명(확장자 제외)이 slug가 된다. 영문 소문자·숫자·하이픈 사용.
- 각 글 맨 위에 frontmatter를 둔다.
  ```markdown
  ---
  title: 글 제목
  date: 2026-01-01
  tags: [태그1, 태그2]
  summary: 목록에 보여줄 한두 문장 요약
  ---
  ```
- `posts/index.json`에 글 목록(slug, title, date, tags, summary)을 유지한다. 글을 추가하면 목록도 갱신한다.
- 지원할 마크다운 문법: 제목, 문단, 강조, 링크, 이미지, 목록, 인용, 인라인 코드, 코드 블록, 표, 구분선.
- 마크다운 본문을 HTML로 바꿀 때 **HTML 이스케이프**를 반드시 적용한다(XSS 방지). 링크는 `javascript:` 스킴 차단.

## 5. 디자인 가이드
- 인상: 깔끔, 모던, 여백이 넉넉한 읽기 중심 레이아웃.
- 본문 폭 약 65~70ch(`max-width`), 행간 1.7 이상, 본문 글자 크기 16~18px.
- 폰트: 시스템 폰트 스택 기본. 한글 가독성을 위해 `Pretendard`, `Noto Sans KR`, `Apple SD Gothic Neo`, `Malgun Gothic`을 폴백으로 포함. 코드는 모노스페이스 스택.
- 색상·간격·반경·그림자는 **CSS 변수(디자인 토큰)** 로만 정의하고, 컴포넌트에서 하드코딩하지 않는다.
- 코드 블록: 배경 구분, 둥근 모서리, 가로 스크롤은 블록 내부에서만.
- 과한 장식·애니메이션 지양. 전환은 짧고 은은하게(`prefers-reduced-motion` 존중).

## 6. 다크모드
- 기본값은 OS 설정(`prefers-color-scheme`)을 따른다.
- 헤더에 수동 토글 버튼을 두고 선택값을 `localStorage`에 저장한다.
- 테마는 `<html data-theme="light|dark">` 속성과 CSS 변수로 전환한다.
- 첫 화면 깜빡임(FOUC) 방지를 위해 `<head>`에 작은 인라인 스크립트로 저장된 테마를 먼저 적용한다.
- 텍스트 대비는 WCAG AA(본문 4.5:1) 이상. 이미지·코드 블록도 다크모드에서 눈이 편해야 한다.

## 7. 반응형 (모바일)
- **모바일 우선(mobile-first)** 으로 작성하고 `min-width` 미디어 쿼리로 확장한다. 기준: 600px, 900px.
- `<meta name="viewport" content="width=device-width, initial-scale=1">` 필수.
- 터치 타깃 최소 44×44px. 가로 스크롤이 생기면 안 된다(표·코드는 내부 스크롤, 이미지는 `max-width: 100%`).
- 확인 폭: 360px, 768px, 1280px.

## 8. 접근성 / SEO
- 시맨틱 태그(`header`, `nav`, `main`, `article`, `footer`) 사용, 제목 계층 유지.
- 이미지 `alt`, 키보드 포커스 표시, 토글 버튼 `aria-label`/`aria-pressed`.
- 페이지별 `<title>`과 `meta description`을 글 정보로 동적으로 설정.
- `lang="ko"` 지정.

## 9. 실행 / 확인 방법
`fetch`로 `.md`를 읽기 때문에 `file://`로 열면 동작하지 않는다. 로컬 서버로 확인한다.

```powershell
python -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속.

## 10. 작업 규칙
- 응답과 주석은 **한국어**로 작성한다(코드 식별자는 영어).
- 변경은 작게, 한 번에 한 기능씩 진행한다.
- 새 의존성·외부 CDN 추가 전 반드시 사용자에게 확인한다.
- 매 변경마다 **다크모드 / 모바일 / 접근성** 세 가지를 점검한다.
- 기존 글(`posts/*.md`)의 내용은 요청 없이 수정하지 않는다.

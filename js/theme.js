// 다크모드 토글: 저장된 선택 > OS 설정 순으로 적용
const KEY = "theme";
const root = document.documentElement;
const button = document.getElementById("themeToggle");

function stored() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function apply(theme, save = false) {
  root.dataset.theme = theme;
  if (save) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* 저장 불가 환경은 무시 */
    }
  }
  if (button) {
    const dark = theme === "dark";
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", dark ? "라이트 모드로 전환" : "다크 모드로 전환");
  }
}

const media = window.matchMedia("(prefers-color-scheme: dark)");
apply(stored() || (media.matches ? "dark" : "light"));

button?.addEventListener("click", () => {
  apply(root.dataset.theme === "dark" ? "light" : "dark", true);
});

// 사용자가 직접 고르지 않았다면 OS 설정 변경을 따라간다
media.addEventListener("change", (e) => {
  if (!stored()) apply(e.matches ? "dark" : "light");
});

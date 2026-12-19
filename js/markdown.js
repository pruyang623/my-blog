// 의존성 없는 간단한 마크다운 → HTML 변환기
// 지원: 제목, 문단, 강조, 링크, 이미지, 목록(중첩/체크박스), 인용, 인라인 코드, 코드 블록, 표, 구분선
// 모든 텍스트는 HTML 이스케이프되며, 링크/이미지의 위험한 스킴은 차단한다.

export function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// URL이 안전한지 검사 (javascript:, data: 등 차단)
function safeUrl(url) {
  const compact = url.replace(/[\u0000-\u0020]/g, "");
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact) && !/^(https?:|mailto:)/i.test(compact)) {
    return "#";
  }
  return url.trim();
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/** frontmatter(---)를 분리한다. */
export function parseFrontmatter(src) {
  const text = src.replace(/\r\n?/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };

  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([\w-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((v) => v.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, "");
    }
    meta[kv[1]] = value;
  }
  return { meta, body: m[2] };
}

/** 인라인 문법 변환 */
function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\uE000${codes.length - 1}\uE000`;
  });

  s = escapeHtml(s);

  // 이미지, 링크
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => {
    return `<img src="${safeUrl(url)}" alt="${alt}" loading="lazy">`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const external = /^https?:/i.test(url);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${safeUrl(url)}"${attrs}>${label}</a>`;
  });

  // 강조
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  // 코드 복원
  s = s.replace(/\uE000(\d+)\uE000/g, (_, i) => `<code>${escapeHtml(codes[i])}</code>`);
  return s;
}

const LIST_RE = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
const FENCE_RE = /^(```|~~~)\s*([\w+-]*)/;
const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const HR_RE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const TABLE_SEP_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

const isBlank = (l) => /^\s*$/.test(l);

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function startsBlock(lines, i) {
  const l = lines[i];
  return (
    FENCE_RE.test(l) ||
    HEADING_RE.test(l) ||
    HR_RE.test(l) ||
    /^>/.test(l) ||
    LIST_RE.test(l) ||
    (l.includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1]) && lines[i + 1].includes("-"))
  );
}

function renderList(lines, start) {
  const first = lines[start].match(LIST_RE);
  const indent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const items = [];
  let i = start;

  while (i < lines.length) {
    const m = lines[i].match(LIST_RE);
    if (!m || m[1].length !== indent || /\d/.test(m[2]) !== ordered) break;
    const text = m[3];
    i++;
    const sub = [];
    while (i < lines.length) {
      const l = lines[i];
      const lm = l.match(LIST_RE);
      if (lm && lm[1].length > indent) {
        sub.push(l);
        i++;
      } else if (!lm && !isBlank(l) && l.search(/\S/) > indent) {
        sub.push(l.trim());
        i++;
      } else {
        break;
      }
    }
    items.push({ text, sub });
  }

  const tag = ordered ? "ol" : "ul";
  const html = items
    .map(({ text, sub }) => {
      let cls = "";
      let body = text;
      const task = text.match(/^\[( |x|X)\]\s+(.*)$/);
      if (task) {
        cls = ' class="task"';
        const checked = task[1] !== " " ? " checked" : "";
        body = `<input type="checkbox" disabled${checked}> ${task[2]}`;
        body = body.replace(/^(<input[^>]*> )(.*)$/, (_, box, rest) => box + inline(rest));
      } else {
        body = inline(text);
      }
      const nested = sub.length ? render(sub.join("\n")) : "";
      return `<li${cls}>${body}${nested}</li>`;
    })
    .join("");
  return { html: `<${tag}>${html}</${tag}>`, next: i };
}

/** 마크다운 본문을 HTML 문자열로 변환 */
export function render(md) {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      i++;
      continue;
    }

    let m;

    // 코드 블록
    if ((m = line.match(FENCE_RE))) {
      const [, fence, lang] = m;
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith(fence)) {
        buf.push(lines[i]);
        i++;
      }
      i++;
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : "";
      out.push(`<pre><code${cls}>${escapeHtml(buf.join("\n"))}</code></pre>`);
      continue;
    }

    // 제목
    if ((m = line.match(HEADING_RE))) {
      const level = m[1].length;
      const id = slugify(m[2].replace(/[`*_~]/g, ""));
      out.push(`<h${level}${id ? ` id="${escapeHtml(id)}"` : ""}>${inline(m[2])}</h${level}>`);
      i++;
      continue;
    }

    // 구분선
    if (HR_RE.test(line)) {
      out.push("<hr>");
      i++;
      continue;
    }

    // 인용
    if (/^>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote>${render(buf.join("\n"))}</blockquote>`);
      continue;
    }

    // 목록
    if (LIST_RE.test(line)) {
      const { html, next } = renderList(lines, i);
      out.push(html);
      i = next;
      continue;
    }

    // 표
    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1]) && lines[i + 1].includes("-")) {
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) =>
        /^:-+:$/.test(c) ? "center" : /-:$/.test(c) ? "right" : "left"
      );
      i += 2;
      const rows = [];
      while (i < lines.length && !isBlank(lines[i]) && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const cell = (tag, c, idx) =>
        `<${tag} style="text-align:${aligns[idx] || "left"}">${inline(c)}</${tag}>`;
      out.push(
        `<div class="table-wrap"><table><thead><tr>${head.map((c, k) => cell("th", c, k)).join("")}</tr></thead>` +
          `<tbody>${rows.map((r) => `<tr>${r.map((c, k) => cell("td", c, k)).join("")}</tr>`).join("")}</tbody></table></div>`
      );
      continue;
    }

    // 문단
    const buf = [line];
    i++;
    while (i < lines.length && !isBlank(lines[i]) && !startsBlock(lines, i)) {
      buf.push(lines[i]);
      i++;
    }
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }

  return out.join("\n");
}

/** 읽기 시간 계산용: 마크다운을 대략적인 순수 텍스트로 */
export function plainText(md) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_>#~\-|]/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

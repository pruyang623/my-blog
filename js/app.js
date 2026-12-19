import "./theme.js";
import { parseFrontmatter, render, plainText } from "./markdown.js";

const SITE_NAME = "My Blog";
const $ = (sel) => document.querySelector(sel);

function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "text") node.textContent = v;
    else if (k === "class") node.className = v;
    else node.setAttribute(k, v);
  }
  for (const c of [].concat(children)) if (c) node.append(c);
  return node;
}

function tagList(tags = []) {
  if (!tags.length) return null;
  const ul = el("ul", { class: "tags" });
  for (const tag of tags) {
    const li = el("li");
    li.append(el("a", { class: "tag", href: `index.html?tag=${encodeURIComponent(tag)}`, text: `#${tag}` }));
    ul.append(li);
  }
  return ul;
}

function showState(message) {
  const box = $("#content");
  box.replaceChildren(el("p", { class: "state", text: message }));
}

async function loadIndex() {
  const res = await fetch("posts/index.json");
  if (!res.ok) throw new Error("글 목록을 불러오지 못했습니다.");
  const list = await res.json();
  return list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function setMeta(title, description) {
  document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && description) meta.setAttribute("content", description);
}

/* ===== 목록 페이지 ===== */
async function initList() {
  const params = new URLSearchParams(location.search);
  const tag = params.get("tag");
  try {
    const all = await loadIndex();
    let posts = all;
    const filterBar = $("#filter");
    if (tag) {
      posts = posts.filter((p) => (p.tags || []).includes(tag));
      filterBar.hidden = false;
      filterBar.replaceChildren(
        el("span", { text: `태그: #${tag}` }),
        el("a", { href: "index.html", text: "필터 해제" })
      );
      setMeta(`#${tag}`);
    }
    if (!posts.length) return showState("표시할 글이 없습니다.");

    const ul = el("ul", { class: "post-list" });
    for (const p of posts) {
      // 번호는 전체 글 기준(가장 오래된 글이 01)
      const no = String(all.length - all.indexOf(p)).padStart(2, "0");
      const card = el("li", { class: "post-card" }, [
        el("span", { class: "idx", "aria-hidden": "true", text: no }),
        el("div", { class: "card-body" }, [
          el("h2", {}, el("a", { href: `post.html?slug=${encodeURIComponent(p.slug)}`, text: p.title })),
          el("p", { text: p.summary || "" }),
          el("div", { class: "meta" }, [el("time", { datetime: p.date, text: formatDate(p.date) }), tagList(p.tags)]),
        ]),
      ]);
      ul.append(card);
    }
    $("#content").replaceChildren(ul);
  } catch (err) {
    showState(`${err.message} 로컬 서버(python -m http.server)로 실행했는지 확인하세요.`);
  }
}

/* ===== 상세 페이지 ===== */
async function initPost() {
  const slug = new URLSearchParams(location.search).get("slug") || "";
  if (!/^[a-z0-9-]+$/.test(slug)) return showState("올바르지 않은 글 주소입니다.");

  try {
    const [res, posts] = await Promise.all([fetch(`posts/${slug}.md`), loadIndex()]);
    if (!res.ok) return showState("글을 찾을 수 없습니다.");

    const { meta, body } = parseFrontmatter(await res.text());
    const title = meta.title || slug;
    const minutes = Math.max(1, Math.ceil(plainText(body).length / 500));
    setMeta(title, meta.summary);

    const article = el("article", { class: "article" }, [
      el("header", { class: "article-header" }, [
        el("a", { class: "back-link", href: "index.html", text: "← 글 목록" }),
        el("h1", { text: title }),
      ]),
    ]);

    const tags = Array.isArray(meta.tags) ? meta.tags : [];
    const info = el("dl", { class: "article-meta" }, [
      meta.date ? metaItem("날짜", el("time", { datetime: meta.date, text: formatDate(meta.date) })) : null,
      metaItem("읽는 시간", document.createTextNode(`약 ${minutes}분`)),
      tags.length ? metaItem("태그", tagList(tags)) : null,
    ]);

    const prose = el("div", { class: "prose" });
    prose.innerHTML = render(body); // render()가 모든 텍스트를 이스케이프한다
    article.append(el("div", { class: "article-layout" }, [info, prose]));

    // 이전/다음 글 (목록은 최신순)
    const idx = posts.findIndex((p) => p.slug === slug);
    const newer = idx > 0 ? posts[idx - 1] : null;
    const older = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null;
    if (newer || older) {
      const nav = el("nav", { class: "post-nav", "aria-label": "이전·다음 글" });
      if (older) nav.append(navLink(older, "이전 글", "prev"));
      if (newer) nav.append(navLink(newer, "다음 글", "next"));
      article.append(nav);
    }

    $("#content").replaceChildren(article);
  } catch (err) {
    showState(`${err.message} 로컬 서버(python -m http.server)로 실행했는지 확인하세요.`);
  }
}

function metaItem(label, valueNode) {
  return el("div", { class: "meta-item" }, [el("dt", { text: label }), el("dd", {}, valueNode)]);
}

function navLink(post, label, cls) {
  return el("a", { class: cls, href: `post.html?slug=${encodeURIComponent(post.slug)}` }, [
    el("small", { text: label }),
    el("span", { text: post.title }),
  ]);
}

const page = document.body.dataset.page;
if (page === "list") initList();
else if (page === "post") initPost();

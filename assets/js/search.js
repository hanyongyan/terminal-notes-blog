(() => {
  const form = document.querySelector("[data-search-form]");
  const input = form.elements.q;
  const status = document.querySelector("[data-search-status]");
  const results = document.querySelector("[data-search-results]");
  const normalize = value => value.normalize("NFKC").toLowerCase();
  let recordsRequest;
  let searchVersion = 0;

  function loadRecords() {
    if (!recordsRequest) {
      recordsRequest = fetch(form.dataset.index)
        .then(response => {
          if (!response.ok) throw new Error("Search index unavailable");
          return response.json();
        })
        .then(records => records.map(post => ({
          ...post,
          searchable: {
            title: normalize(post.title),
            summary: normalize(post.description),
            body: normalize(post.body),
            labels: normalize([...post.tags, ...post.categories].join(" "))
          }
        })))
        .catch(error => {
          recordsRequest = null;
          throw error;
        });
    }
    return recordsRequest;
  }

  function rank(fields, terms, phrase) {
    let score = fields.title.includes(phrase) ? 15 : 0;
    for (const term of terms) {
      const weight = 10 * Number(fields.title.includes(term))
        + 6 * Number(fields.labels.includes(term))
        + 3 * Number(fields.summary.includes(term))
        + Number(fields.body.includes(term));
      if (!weight) return 0;
      score += weight;
    }
    return score;
  }

  function clip(post, terms) {
    const description = post.description || post.body;
    if (terms.some(term => post.searchable.summary.includes(term))) return description.slice(0, 142);

    const body = post.body.replace(/\s+/g, " ");
    const normalizedBody = normalize(body);
    const hits = terms.map(term => normalizedBody.indexOf(term)).filter(position => position >= 0);
    if (!hits.length) return description.slice(0, 142);

    const start = Math.max(0, Math.min(...hits) - 32);
    const end = Math.min(start + 142, body.length);
    return (start ? "…" : "") + body.slice(start, end) + (end < body.length ? "…" : "");
  }

  function highlight(node, value, matcher) {
    let offset = 0;
    for (const match of value.matchAll(matcher)) {
      node.append(value.slice(offset, match.index));
      const mark = document.createElement("mark");
      mark.textContent = match[0];
      node.append(mark);
      offset = match.index + match[0].length;
    }
    node.append(value.slice(offset));
  }

  function renderResults(matches, terms) {
    const alternatives = [...terms]
      .sort((left, right) => right.length - left.length)
      .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const matcher = new RegExp(alternatives.join("|"), "giu");
    const fragment = document.createDocumentFragment();

    for (const { post } of matches) {
      const row = document.createElement("li");
      row.className = "post-card search-result";
      const content = document.createElement("div");
      const title = document.createElement("a");
      title.className = "result-title";
      title.href = post.url;
      highlight(title, post.title, matcher);
      const meta = document.createElement("div");
      meta.className = "post-kicker";
      const date = document.createElement("time");
      date.dateTime = post.date;
      date.textContent = post.date;
      meta.append(date);
      if (post.categories.length) meta.append(post.categories.join(" · "));
      const snippet = document.createElement("p");
      highlight(snippet, clip(post, terms), matcher);
      content.append(meta, title, snippet);
      row.append(content);
      fragment.append(row);
    }
    results.replaceChildren(fragment);
  }

  async function search() {
    const version = ++searchVersion;
    const query = input.value.trim();
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);

    results.replaceChildren();
    if (!query) {
      status.textContent = "输入关键词，搜索文章标题、标签和正文。";
      return;
    }

    const phrase = normalize(query);
    const terms = [...new Set(phrase.split(/\s+/))];
    status.textContent = "正在搜索…";
    try {
      const records = await loadRecords();
      if (version !== searchVersion) return;
      const matches = records
        .map(post => ({ post, score: rank(post.searchable, terms, phrase) }))
        .filter(match => match.score > 0)
        .sort((left, right) => right.score - left.score);
      status.textContent = matches.length
        ? "找到 " + matches.length + " 篇文章。"
        : "没有找到匹配的文章，试试其他关键词。";
      renderResults(matches, terms);
    } catch {
      if (version === searchVersion) status.textContent = "搜索索引加载失败，请重试。";
    }
  }

  form.hidden = false;
  input.value = (new URLSearchParams(window.location.search).get("q") || "").slice(0, input.maxLength);
  form.addEventListener("submit", event => {
    event.preventDefault();
    search();
  });
  input.addEventListener("input", search);
  if (window.matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  search();
})();

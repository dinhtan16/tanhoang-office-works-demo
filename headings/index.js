/** Mount beside the viewer, outside its React root. Titles come from untrusted documents. */
export function mountHeadings(host, controller, options = {}) {
  let lang = options.language ?? "vi";
  let theme = options.theme ?? "auto";
  let expanded =
    options.open ?? !window.matchMedia("(max-width: 760px)").matches;
  let outline,
    nodes = [],
    active,
    atStart = false;
  const folded = new Set();
  const t = (vi, en) => (lang === "vi" ? vi : en);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (cls, label, fn) => {
    const b = el("button", cls, label);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const panel = el("div", "th-headings");
  const header = el("div", "th-heading-bar");
  const list = el("div", "th-heading-list");
  const title = el("strong", "th-heading-title");
  const close = button("th-head-control", "×", () => {
    expanded = false;
    layout();
    reopen.focus();
  });
  const reopen = button("th-head-control", "☰", () => {
    expanded = true;
    layout();
    close.focus();
  });
  const fold = button("th-head-control", "", () => {
    const collapse = nodes.some((n) => n.branch && !folded.has(n.id));
    folded.clear();
    if (collapse) for (const n of nodes) if (n.branch) folded.add(n.id);
    layout();
  });
  const start = button("th-head-start", "", () => {
    atStart = true;
    controller.gotoPage(1);
    controller.goto("0");
    highlight();
  });
  panel.setAttribute("role", "navigation");
  header.append(title, fold, close);
  panel.append(reopen, header, list);
  host.append(panel);
  function highlight() {
    let selected = atStart ? null : nodes.find((n) => n.current);
    while (selected?.row.hidden) selected = selected.parent;
    const next = selected?.button ?? start;
    if (next === active) return;
    active?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    active = next;
    if (expanded && next.isConnected) {
      const a = next.getBoundingClientRect(),
        b = list.getBoundingClientRect();
      if (a.top < b.top) list.scrollTop -= b.top - a.top;
      else if (a.bottom > b.bottom) list.scrollTop += a.bottom - b.bottom;
    }
  }
  function layout() {
    panel.hidden = !outline;
    if (!outline) return;
    panel.lang = lang;
    panel.dataset.theme = theme;
    panel.dataset.open = String(expanded);
    reopen.hidden = expanded;
    header.hidden = list.hidden = !expanded;
    title.textContent = t("Tiêu đề", "Headings");
    panel.setAttribute("aria-label", title.textContent);
    reopen.title = t("Mở danh sách tiêu đề", "Show headings");
    close.title = t("Đóng danh sách tiêu đề", "Close headings");
    start.textContent = t("Đầu tài liệu", "Beginning of document");
    fold.hidden = !nodes.some((n) => n.branch);
    const collapse = nodes.some((n) => n.branch && !folded.has(n.id));
    fold.title = collapse
      ? t("Thu gọn tất cả", "Collapse all")
      : t("Mở rộng tất cả", "Expand all");
    fold.textContent = collapse ? "⇈" : "⇊";
    for (const b of [fold, close, reopen])
      b.setAttribute("aria-label", b.title);
    for (const n of nodes) {
      n.row.hidden =
        !!n.parent && (n.parent.row.hidden || folded.has(n.parent.id));
      if (!n.branch) continue;
      const open = !folded.has(n.id);
      n.toggle.setAttribute("aria-expanded", String(open));
      n.toggle.setAttribute(
        "aria-label",
        (open ? t("Thu gọn", "Collapse") : t("Mở rộng", "Expand")) +
          " " +
          n.title,
      );
    }
    highlight();
  }
  function render() {
    const stack = [];
    nodes = outline.items.map((item, i) => {
      while (stack.length && stack.at(-1).level >= item.level) stack.pop();
      const parent = stack.at(-1);
      const row = el("div", "th-head-row");
      row.style.paddingInlineStart = stack.length * 15 + "px";
      const branch = outline.items[i + 1]?.level > item.level;
      const toggle = branch
        ? button("th-head-toggle", "", () => {
            if (!folded.delete(item.id)) folded.add(item.id);
            layout();
          })
        : el("span", "th-head-spacer");
      const jump = button("th-head-jump", item.title, () => {
        atStart = false;
        controller.goto(item.id);
        highlight();
      });
      row.append(toggle, jump);
      const node = { ...item, parent, row, branch, toggle, button: jump };
      stack.push(node);
      return node;
    });
    list.replaceChildren(start, ...nodes.map((n) => n.row));
    if (!nodes.length)
      list.append(
        el(
          "p",
          "th-head-empty",
          t(
            "Áp dụng kiểu Tiêu đề để tạo dàn ý.",
            "Apply heading styles to create an outline.",
          ),
        ),
      );
    active = null;
    layout();
  }
  function refresh() {
    const state = controller.snapshot();
    const next =
      state.kind === "docx" && state.outline?.kind === "headings"
        ? state.outline
        : null;
    if (state.page?.current > 1) atStart = false;
    if (next === outline) return;
    outline = next;
    if (!outline) {
      nodes = [];
      folded.clear();
      list.replaceChildren();
      atStart = false;
      layout();
      return;
    }
    if (
      nodes.length &&
      nodes.length === outline.items.length &&
      nodes.every((n, i) => {
        const h = outline.items[i];
        return n.id === h.id && n.title === h.title && n.level === h.level;
      })
    ) {
      nodes.forEach((n, i) => (n.current = outline.items[i].current));
      if (nodes.some((n) => n.current && n.id !== "0")) atStart = false;
      highlight();
    } else render();
  }
  const unsubscribe = controller.subscribe(refresh);
  refresh();
  return {
    update(opts) {
      lang = opts.language ?? lang;
      theme = opts.theme ?? theme;
      if (outline) render();
    },
    destroy() {
      unsubscribe();
      panel.remove();
    },
  };
}

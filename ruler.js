// The Word view virtualizes pages. Measure only the paper currently on screen.
export function wordRulers(host, controller) {
  const size = 21;
  let scroll,
    frame,
    enabled = true;
  const create = () => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "absolute",
      pointerEvents: "none",
      top: "0",
      left: "0",
    });
    return canvas;
  };
  const x = create(),
    y = create();
  x.style.left = size + "px";
  y.style.top = size + "px";
  function context(canvas, width, height) {
    const scale = window.devicePixelRatio || 1;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    ctx.font = "10px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    return ctx;
  }
  function draw() {
    frame = undefined;
    const state = controller.snapshot();
    const next =
      enabled && state.kind === "docx"
        ? host.querySelector(".de-pages")?.closest(".de-scroll")
        : null;
    if (next !== scroll) {
      detach();
      scroll = next;
      if (scroll) {
        scroll.style.margin = size + "px 0 0 " + size + "px";
        scroll.parentElement.append(x, y);
        scroll.addEventListener("scroll", schedule);
        resize.observe(scroll);
        pages.observe(scroll.querySelector(".de-pages"), {
          childList: true,
          attributes: true,
          attributeFilter: ["style"],
        });
      }
    }
    if (!scroll) return;
    const bounds = scroll.getBoundingClientRect();
    const horizontal = context(x, scroll.clientWidth, size);
    const vertical = context(y, size, scroll.clientHeight);
    const css = getComputedStyle(scroll);
    const color = (key) => css.getPropertyValue("--de-" + key).trim();
    function ticks(ctx, offset, length, cm, vertical) {
      ctx.save();
      if (vertical) {
        ctx.translate(0, offset);
        ctx.rotate(-Math.PI / 2);
        ctx.scale(-1, 1);
      } else ctx.translate(offset, 0);
      ctx.fillStyle = color("chrome");
      ctx.fillRect(0, 0, length, size);
      ctx.fillStyle = color("muted");
      const divisions = cm >= 30 ? 10 : cm >= 15 ? 5 : 2;
      const every = Math.max(1, Math.ceil(20 / cm));
      for (let i = 0; (i * cm) / divisions < length; i++) {
        const pos = (i * cm) / divisions;
        const major = i % divisions === 0;
        const h = major ? 6 : (i * 2) % divisions === 0 ? 4 : 2;
        ctx.fillRect(Math.round(pos), size - h, 1, h);
        if (i && i % (every * divisions) === 0 && pos < length - 6) {
          ctx.save();
          ctx.translate(pos, 8);
          if (vertical) ctx.scale(-1, 1);
          ctx.fillText(String(i / divisions), 0, 0);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    let drawn = false;
    for (const page of scroll.querySelectorAll(".de-page[data-page]")) {
      const rect = page.getBoundingClientRect();
      if (rect.bottom <= bounds.top || rect.top >= bounds.bottom) continue;
      const zoom =
        Number(page.querySelector(".de-page-inner")?.style.zoom) ||
        state.zoom?.effective ||
        1;
      const cm = (96 / 2.54) * zoom;
      if (!drawn)
        ticks(horizontal, rect.left - bounds.left, rect.width, cm, false);
      ticks(vertical, rect.top - bounds.top, rect.height, cm, true);
      drawn = true;
    }
  }
  function schedule() {
    frame ??= requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(schedule);
  const pages = new MutationObserver(schedule);
  const off = controller.subscribe(schedule);
  function detach() {
    resize.disconnect();
    pages.disconnect();
    if (scroll) {
      scroll.removeEventListener("scroll", schedule);
      scroll.style.removeProperty("margin");
    }
    x.remove();
    y.remove();
    scroll = null;
  }
  schedule();
  return {
    update(show) {
      enabled = show;
      schedule();
    },
    destroy() {
      off();
      cancelAnimationFrame(frame);
      detach();
    },
  };
}

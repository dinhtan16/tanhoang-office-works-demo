import { languagePicker } from "./vi.js";

export function officeSettings(getViewer, translatePage, onSettings) {
  const key = "tanhoang.office.preferences";
  const defaults = {
    theme: "auto",
    comments: true,
    thumbnails: true,
    rulers: true,
    captureSelectAll: true,
  };
  let state = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (["light", "dark", "auto"].includes(saved?.theme))
      state.theme = saved.theme;
    for (const name of [
      "comments",
      "thumbnails",
      "captureSelectAll",
      "rulers",
    ]) {
      if (typeof saved?.[name] === "boolean") state[name] = saved[name];
    }
  } catch {}
  const dialog = document.createElement("dialog");
  dialog.className = "office-settings";
  dialog.setAttribute("aria-labelledby", "settings-title");
  dialog.innerHTML = `
    <div class="de-root">
      <div class="de-dialog de-ps">
        <div class="de-dialog-title" id="settings-title"></div>
        <div class="de-ps-row">
          <span class="de-ps-head" id="language-label"></span>
          <div class="de-hfd-tabs" role="group" aria-labelledby="language-label">
            <button lang="en">ENG</button><button lang="vi">VIET</button>
          </div>
        </div>
        <label class="de-ps-row de-ps-wide">
          <span class="de-ps-head" id="theme-label"></span>
          <select name="theme"><option value="auto"></option><option value="light"></option><option value="dark"></option></select>
        </label>
        <div class="de-details-sep"></div>
        <div class="de-ps-head" id="advanced"></div>
        <label class="de-dv-opt" id="ruler-choice"><input type="checkbox" name="rulers"><span></span></label>
        <label class="de-dv-opt"><input type="checkbox" name="comments"><span></span></label>
        <label class="de-dv-opt"><input type="checkbox" name="thumbnails"><span></span></label>
        <label class="de-dv-opt"><input type="checkbox" name="captureSelectAll"><span></span></label>
        <div class="de-dialog-btns">
          <button class="de-btn de-dialog-extra"></button>
          <button class="de-btn de-btn-primary"></button>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);
  const q = (s) => dialog.querySelector(s);
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const syncColor = () =>
    q(".de-root").classList.toggle(
      "de-dark",
      state.theme === "dark" || (state.theme === "auto" && scheme.matches),
    );
  scheme.addEventListener("change", syncColor);
  const open = () => dialog.showModal();
  const shortcut = document.querySelector("#preferences");
  if (shortcut) {
    shortcut.onclick = open;
    q("#ruler-choice").remove();
  }
  let options;
  function apply() {
    syncColor();
    q("select").value = state.theme;
    for (const box of dialog.querySelectorAll("input"))
      box.checked = state[box.name];
    options = {
      ...options,
      ...state,
      comments: state.comments ? undefined : false,
    };
    getViewer()?.update(options);
    onSettings?.(options);
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
    apply();
  }
  dialog.onchange = ({ target }) => {
    state[target.name] =
      target.type === "checkbox" ? target.checked : target.value;
    save();
  };
  const choose = (lang) =>
    document.querySelector('#language button[lang="' + lang + '"]').click();
  const languages = dialog.querySelectorAll("button[lang]");
  for (const button of languages) button.onclick = () => choose(button.lang);
  q(".de-btn-primary").onclick = () => dialog.close();
  q(".de-dialog-extra").onclick = () => {
    state = { ...defaults };
    choose("vi");
    save();
  };
  languagePicker(document.querySelector("#language"), (lang, strings) => {
    translatePage(lang);
    const t = (vi, en) => (lang === "vi" ? vi : en);
    const title = t("Cài đặt", "Settings");
    if (shortcut) shortcut.textContent = title;
    q("#settings-title").textContent = title;
    q("#language-label").textContent = t("Ngôn ngữ", "Language");
    q("#theme-label").textContent = t("Giao diện", "Theme");
    q("[value=auto]").textContent = t("Theo hệ thống", "System");
    q("[value=light]").textContent = t("Sáng", "Light");
    q("[value=dark]").textContent = t("Tối", "Dark");
    if (!shortcut)
      q("[name=rulers]+span").textContent = t(
        "Hiện thước Word (cm)",
        "Show Word rulers (cm)",
      );
    q("#advanced").textContent = t("Nâng cao", "Advanced");
    q("[name=comments]+span").textContent = t(
      "Hiện bình luận",
      "Show comments",
    );
    q("[name=thumbnails]+span").textContent = t(
      "Hiện hình thu nhỏ trang chiếu PowerPoint",
      "Show PowerPoint slide thumbnails",
    );
    q("[name=captureSelectAll]+span").textContent = t(
      "Cho phép Ctrl/⌘+A từ ngoài vùng soạn thảo",
      "Allow Ctrl/⌘+A outside the editor",
    );
    q(".de-dialog-extra").textContent = t(
      "Khôi phục mặc định",
      "Restore defaults",
    );
    q(".de-btn-primary").textContent = t("Xong", "Done");
    for (const button of languages) {
      button.classList.toggle("on", button.lang === lang);
      button.setAttribute("aria-pressed", String(button.lang === lang));
    }
    options = { strings, fileMenuItems: [{ label: title, onClick: open }] };
    apply();
  });
  return () => options;
}

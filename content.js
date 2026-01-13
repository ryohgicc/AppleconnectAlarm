(() => {
  const TARGET_ORIGIN = "https://appstoreconnect.apple.com";
  const TARGET_PATH_PREFIX = "/apps";
  const SNOOZE_KEY = "otterlife_snooze_until_ms";
  const MODAL_ID = "otterlife-asc-reminder-modal";

  const storage =
    typeof chrome !== "undefined" && chrome.storage && chrome.storage.local
      ? chrome.storage.local
      : typeof browser !== "undefined" && browser.storage && browser.storage.local
        ? browser.storage.local
        : null;

  const runtime =
    typeof chrome !== "undefined" && chrome.runtime
      ? chrome.runtime
      : typeof browser !== "undefined" && browser.runtime
        ? browser.runtime
        : null;

  const isTargetUrl = (urlString) => {
    try {
      const url = new URL(urlString);
      return url.origin === TARGET_ORIGIN && url.pathname.startsWith(TARGET_PATH_PREFIX);
    } catch {
      return false;
    }
  };

  const getNextLocalMidnightMs = () => {
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0);
    return next.getTime();
  };

  const getSnoozeUntilMs = async () => {
    if (!storage) return 0;
    const result = await new Promise((resolve) => storage.get([SNOOZE_KEY], resolve));
    const value = Number(result?.[SNOOZE_KEY] ?? 0);
    return Number.isFinite(value) ? value : 0;
  };

  const setSnoozeUntilMs = async (untilMs) => {
    if (!storage) return;
    await new Promise((resolve) => storage.set({ [SNOOZE_KEY]: untilMs }, resolve));
  };

  const removeExistingModal = () => {
    const existing = document.getElementById(MODAL_ID);
    if (existing) existing.remove();
  };

  const hideModal = () => {
    const existing = document.getElementById(MODAL_ID);
    if (existing) existing.remove();
  };

  const showModal = () => {
    removeExistingModal();

    const overlay = document.createElement("div");
    overlay.id = MODAL_ID;
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.zIndex = "2147483647";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.background = "rgba(0, 0, 0, 0.55)";
    overlay.style.padding = "24px";

    const panel = document.createElement("div");
    panel.style.width = "min(720px, 92vw)";
    panel.style.borderRadius = "16px";
    panel.style.background = "#ffffff";
    panel.style.boxShadow = "0 18px 60px rgba(0, 0, 0, 0.35)";
    panel.style.padding = "28px 24px";
    panel.style.fontFamily =
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

    const header = document.createElement("div");
    header.style.display = "flex";
    header.style.alignItems = "center";
    header.style.gap = "10px";
    header.style.marginBottom = "12px";

    const title = document.createElement("div");
    title.textContent = "提醒";
    title.style.fontSize = "22px";
    title.style.fontWeight = "700";
    title.style.color = "#111827";

    header.appendChild(title);

    const message = document.createElement("div");
    message.style.fontSize = "26px";
    message.style.lineHeight = "1.35";
    message.style.fontWeight = "700";
    message.style.color = "#111827";
    message.style.marginBottom = "22px";
    message.style.display = "flex";
    message.style.alignItems = "center";
    message.style.flexWrap = "wrap";
    message.style.gap = "10px";

    const buildIconLabel = (iconFileName, labelText) => {
      const wrap = document.createElement("span");
      wrap.style.display = "inline-flex";
      wrap.style.alignItems = "center";
      wrap.style.gap = "10px";

      const img = document.createElement("img");
      img.alt = labelText;
      img.style.width = "34px";
      img.style.height = "34px";
      img.style.objectFit = "contain";
      img.style.display = "block";
      img.src = runtime?.getURL ? runtime.getURL(iconFileName) : "";

      const label = document.createElement("span");
      label.textContent = labelText;

      wrap.appendChild(img);
      wrap.appendChild(label);
      return wrap;
    };

    const tail = document.createElement("span");
    tail.textContent = "版本过审后发布前记得开版本号控制&更新日志控制！";

    message.appendChild(buildIconLabel("otter_icon.png", "OtterLife、"));
    message.appendChild(buildIconLabel("birth_icon.png", "生辰、"));
    message.appendChild(buildIconLabel("snapcare_icon.png", "SnapCare"));
    message.appendChild(tail);

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "12px";
    actions.style.justifyContent = "flex-end";
    actions.style.flexWrap = "wrap";

    const snoozeBtn = document.createElement("button");
    snoozeBtn.type = "button";
    snoozeBtn.textContent = "今天不弹出";
    snoozeBtn.style.padding = "12px 16px";
    snoozeBtn.style.fontSize = "18px";
    snoozeBtn.style.borderRadius = "12px";
    snoozeBtn.style.border = "1px solid #d1d5db";
    snoozeBtn.style.background = "#ffffff";
    snoozeBtn.style.color = "#111827";
    snoozeBtn.style.cursor = "pointer";

    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.textContent = "我明白了";
    okBtn.style.padding = "12px 16px";
    okBtn.style.fontSize = "18px";
    okBtn.style.borderRadius = "12px";
    okBtn.style.border = "1px solid #111827";
    okBtn.style.background = "#111827";
    okBtn.style.color = "#ffffff";
    okBtn.style.cursor = "pointer";

    snoozeBtn.addEventListener("click", async () => {
      await setSnoozeUntilMs(getNextLocalMidnightMs());
      hideModal();
    });

    okBtn.addEventListener("click", () => {
      hideModal();
    });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) hideModal();
    });

    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") hideModal();
      },
      { once: true }
    );

    actions.appendChild(snoozeBtn);
    actions.appendChild(okBtn);

    panel.appendChild(header);
    panel.appendChild(message);
    panel.appendChild(actions);
    overlay.appendChild(panel);
    document.documentElement.appendChild(overlay);
  };

  let lastUrl = location.href;

  const maybeShow = async () => {
    if (!isTargetUrl(location.href)) {
      hideModal();
      return;
    }
    const snoozeUntilMs = await getSnoozeUntilMs();
    if (Date.now() < snoozeUntilMs) return;
    showModal();
  };

  const onUrlChange = () => {
    const current = location.href;
    if (current === lastUrl) return;
    lastUrl = current;
    maybeShow();
  };

  const patchHistory = () => {
    const wrap = (original) =>
      function (...args) {
        const ret = original.apply(this, args);
        queueMicrotask(onUrlChange);
        return ret;
      };
    history.pushState = wrap(history.pushState);
    history.replaceState = wrap(history.replaceState);
    window.addEventListener("popstate", onUrlChange);
  };

  patchHistory();
  maybeShow();
})();

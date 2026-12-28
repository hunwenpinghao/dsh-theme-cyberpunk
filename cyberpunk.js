/* ==========================================================================
   DSH // NEON GRID — HUD, boot sequence, telemetry and ambient decoration
   This file is intentionally dependency-free. It runs from <head> so the
   cyber-mode class is present before the app paints, then decorates the DOM.
   ========================================================================== */
(() => {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const forceBoot = new URLSearchParams(location.search).get("cyber") === "boot";
  const scriptURL = (doc.currentScript && doc.currentScript.src) || "";
  const assetBase = scriptURL
    ? scriptURL.slice(0, scriptURL.lastIndexOf("/") + 1)
    : new URL("./assets/cyber/", doc.baseURI).href;

  root.classList.add("cyber-mode");
  root.dataset.cyber = "neon-grid";

  /* keep the browser tab on-brand even when the app rewrites its title */
  const brandTitle = "DSH // NEON GRID";
  const applyTitle = () => {
    if (doc.title !== brandTitle) doc.title = brandTitle;
  };
  const titleNode = doc.querySelector("title");
  if (titleNode) {
    new MutationObserver(applyTitle).observe(titleNode, {
      childList: true,
      characterData: true,
      subtree: true
    });
  }
  applyTitle();
  setTimeout(applyTitle, 0);
  setTimeout(applyTitle, 900);

  /* -- tiny helpers ------------------------------------------------------- */
  const el = (tag, className, html) => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  };
  const hex = (n) =>
    Array.from({ length: n }, () => "0123456789ABCDEF"[Math.floor(Math.random() * 16)]).join("");
  const pad = (n) => String(n).padStart(2, "0");

  /* -- theme colour for mobile chrome ------------------------------------ */
  const themeMeta = doc.querySelector('meta[name="theme-color"]') || el("meta");
  themeMeta.setAttribute("name", "theme-color");
  themeMeta.setAttribute("content", "#03040a");
  if (!themeMeta.parentNode) doc.head.appendChild(themeMeta);

  /* -- boot sequence ----------------------------------------------------- */
  function mountBoot() {
    let seen = false;
    try { seen = sessionStorage.getItem("dsh-cyber-booted") === "1"; } catch (_) {}
    if (reduceMotion || (seen && !forceBoot)) return;
    try { sessionStorage.setItem("dsh-cyber-booted", "1"); } catch (_) {}

    const boot = el("div", "", `
      <div class="cyber-boot-inner">
        <div class="cyber-boot-tag">DSH CORE // BOOT SEQUENCE</div>
        <div class="cyber-boot-logo">NEON<span>//</span>GRID</div>
        <div class="cyber-boot-lines">
          <div class="cyber-boot-line">&gt; LINK ESTABLISHED ......... <b>OK</b></div>
          <div class="cyber-boot-line">&gt; ENCRYPTION 0xA7F3 ........ <b>OK</b></div>
          <div class="cyber-boot-line">&gt; NEURAL INTERFACE ........ <b>SYNC</b></div>
          <div class="cyber-boot-line">&gt; LOADING OPERATOR SHELL ...</div>
        </div>
        <div class="cyber-boot-bar"><i></i></div>
        <div class="cyber-boot-foot">WELCOME BACK, OPERATOR.</div>
      </div>`);
    boot.id = "cyber-boot";
    doc.body.appendChild(boot);
    setTimeout(() => boot.classList.add("is-done"), 1950);
    setTimeout(() => boot.remove(), 2700);
  }

  /* -- HUD -------------------------------------------------------------- */
  function mountTopbar() {
    const bar = el("div", "", `
      <span class="cyber-os-brand"><span class="cyber-tri">◢</span> NEON<span class="cyber-slash">//</span>GRID OS <b>7.7.7</b></span>
      <span class="cyber-seg cyber-optional">
        UPLINK <span class="cyber-bars"><i></i><i></i><i></i><i></i><i></i></span>
        <b id="cyber-uplink">98.7%</b>
      </span>
      <span class="cyber-grow"></span>
      <span class="cyber-seg cyber-optional"><span class="cyber-dot"></span> SECURE CHANNEL</span>
      <span class="cyber-seg cyber-optional">MEM <b id="cyber-mem">2.9M</b></span>
      <span class="cyber-seg"><span class="cyber-dot magenta"></span> <span class="cyber-clock" id="cyber-clock">--:--:--</span></span>
    `);
    bar.id = "cyber-topbar";
    doc.body.appendChild(bar);

    const clock = doc.getElementById("cyber-clock");
    const upd = () => {
      const now = new Date();
      clock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    };
    upd();
    setInterval(upd, 1000);

    if (!reduceMotion) {
      const uplink = doc.getElementById("cyber-uplink");
      setInterval(() => {
        uplink.textContent = (97.4 + Math.random() * 2.4).toFixed(1) + "%";
      }, 3400);
    }
  }

  /* -- ambient overlay --------------------------------------------------- */
  function mountFx() {
    const fx = el("div", "", `
      <div class="cyber-grid"></div>
      <div class="cyber-scan"></div>
      <div class="cyber-vignette"></div>
      <div class="cyber-corner tl"></div>
      <div class="cyber-corner tr"></div>
      <div class="cyber-corner bl"></div>
      <div class="cyber-corner br"></div>
      <div class="cyber-edge">SYS // NEON GRID // 2088</div>
      <div class="cyber-stream" id="cyber-stream"></div>
    `);
    fx.id = "cyber-fx";
    doc.body.appendChild(fx);

    let stream = doc.getElementById("cyber-stream");
    const paintStream = () => {
      const lines = [];
      for (let i = 0; i < 14; i++) lines.push(`${hex(2)}:${hex(4)} ${hex(6)}`);
      stream.textContent = lines.join("\n");
    };
    paintStream();
    if (!reduceMotion) setInterval(paintStream, 900);
  }

  /* -- pointer light ----------------------------------------------------- */
  function mountPointer() {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const glow = el("div");
    glow.id = "cyber-cursor-glow";
    doc.body.appendChild(glow);
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    window.addEventListener("pointermove", (event) => {
      x = event.clientX;
      y = event.clientY;
      glow.style.opacity = ".9";
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    window.addEventListener("pointerleave", () => { glow.style.opacity = "0"; });
    window.addEventListener("blur", () => { glow.style.opacity = "0"; });
  }

  /* -- neon favicon ------------------------------------------------------ */
  function mountFavicon() {
    const icon = doc.createElement("link");
    icon.rel = "icon";
    icon.type = "image/svg+xml";
    icon.href = assetBase + "favicon.svg";
    icon.id = "cyber-favicon";
    doc.head.appendChild(icon);
  }

  const start = () => {
    mountTopbar();
    mountFx();
    mountPointer();
    mountFavicon();
    mountBoot();
  };

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

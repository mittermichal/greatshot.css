/*
 * greatshot.css optional behaviour. GPL-3.0 with additional terms, see LICENSE and NOTICE.
 * Modified port of the cycle, tri-state checkbox, key binding, list, dropdown and
 * text field input logic in
 * ET: Legacy, src/ui/ui_menuitem.c.
 * Copyright (C) 1999-2010 id Software LLC, a ZeniMax Media company.
 * Copyright (C) 2012-2024 ET:Legacy team <mail@etlegacy.com>
 */
const emit = (el, value) =>
  el.dispatchEvent(new CustomEvent("gs-change", { bubbles: true, detail: { value } }));

/* Left click or Enter steps forward, right click steps back, both wrap. */
function stepper(el, step) {
  el.addEventListener("click", (e) => step(1, e));
  el.addEventListener("contextmenu", (e) => { e.preventDefault(); step(-1, e); });
}

/* <button data-gs-cycle="Low|Medium|High">Low</button> */
function cycle(el) {
  const options = el.dataset.gsCycle.split("|");
  stepper(el, (by) => {
    const i = options.indexOf(el.textContent.trim());
    el.textContent = options[(i + by + options.length) % options.length];
    emit(el, el.textContent);
  });
}

/* <input type="checkbox" data-gs-tri="0">  0 = off, 1 = on, 2 = excluded */
function tri(el) {
  const paint = (state) => {
    el.checked = state === 1;
    el.indeterminate = state === 2;
    el.dataset.gsTri = state;
  };
  stepper(el, (by) => {
    const state = (Number(el.dataset.gsTri) + by + 3) % 3;
    // The browser restores the box after a click handler, so paint afterwards.
    setTimeout(() => { paint(state); emit(el, state); });
  });
  paint(Number(el.dataset.gsTri) || 0);
}

/* <button data-gs-bind="KeyW|ArrowUp"></button>: up to two keys per action. */
const keysOf = (el) => el.dataset.gsBind.split("|").filter(Boolean);
const keyName = (code) => code.replace(/^(Key|Digit|Arrow)/, "");
let waiting = null;

function setKeys(el, keys) {
  el.dataset.gsBind = keys.join("|");
  el.textContent = keys.map(keyName).join(" or ") || "Unbound";
}
function stopWaiting() {
  const el = waiting;
  waiting = null;
  el.classList.remove("is-waiting");
  setKeys(el, keysOf(el));
}
function assign(el, code) {
  const own = keysOf(el);
  document.querySelectorAll("[data-gs-bind]").forEach((other) => {
    if (other !== el && keysOf(other).includes(code)) {
      setKeys(other, keysOf(other).filter((k) => k !== code));
      emit(other, keysOf(other));
    }
  });
  // A second key is added; a third key replaces both.
  if (!own.includes(code)) setKeys(el, own.length < 2 ? [...own, code] : [code]);
}
function bind(el) {
  setKeys(el, keysOf(el));
  el.addEventListener("click", () => {
    if (waiting) stopWaiting();
    waiting = el;
    el.classList.add("is-waiting");
    el.textContent = "Press a key";
  });
  el.addEventListener("blur", () => { if (waiting === el) stopWaiting(); });
}
document.addEventListener("keydown", (e) => {
  if (!waiting) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat) return;
  const el = waiting;
  if (e.code === "Backspace") setKeys(el, []);
  else if (e.code !== "Escape") assign(el, e.code);
  stopWaiting();
  if (e.code !== "Escape") emit(el, keysOf(el));
}, true);
// Enter and Space activate buttons on keyup, which would restart the capture.
document.addEventListener("keyup", (e) => {
  if (e.target.matches?.("[data-gs-bind]") && e.code === "Space") e.preventDefault();
}, true);

/* .gs-list: click, arrows, Home/End and Page Up/Down select a row without wrapping.
   Double click or Enter fires gs-activate. Header buttons sort. */
function list(el) {
  const body = el.querySelector("tbody");
  const rows = () => [...body.rows].filter(row => !row.hidden);
  const select = (row) => {
    rows().forEach((r) => {
      r.setAttribute("aria-selected", r === row);
      r.tabIndex = r === row ? 0 : -1;
    });
    emit(el, row.dataset.value ?? row.cells[0].textContent);
  };
  rows().forEach((r, i) => { r.tabIndex = i ? -1 : 0; });
  body.addEventListener("click", (e) => {
    const row = e.target.closest("tr");
    if (row) select(row);
  });
  body.addEventListener("keydown", (e) => {
    if (!e.target.matches("tr")) return;
    const row = e.target;
    if (e.key === "Enter") return activate(row);
    const all = rows();
    const page = Math.max(1, Math.floor((el.clientHeight - el.querySelector("thead").offsetHeight) / row.offsetHeight));
    const by = { ArrowDown: 1, ArrowUp: -1, PageDown: page, PageUp: -page, Home: -all.length, End: all.length }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = all[Math.min(all.length - 1, Math.max(0, all.indexOf(row) + by))];
    select(next);
    next.focus();
  });
  const activate = (row) => row && el.dispatchEvent(new CustomEvent("gs-activate", {
    bubbles: true, detail: { value: row.dataset.value ?? row.cells[0].textContent } }));
  body.addEventListener("dblclick", (e) => {
    if (!e.target.closest("input, button, a")) activate(e.target.closest("tr"));
  });
  el.querySelectorAll("th button").forEach((button) => {
    button.addEventListener("click", () => {
      const th = button.closest("th");
      const dir = th.getAttribute("aria-sort") === "ascending" ? -1 : 1;
      el.querySelectorAll("th").forEach((h) => h.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", dir === 1 ? "ascending" : "descending");
      body.querySelectorAll("td.is-sorted").forEach(cell => cell.classList.remove("is-sorted"));
      for (const row of body.rows) row.cells[th.cellIndex].classList.add("is-sorted");
      const text = (r) => r.cells[th.cellIndex].textContent;
      body.append(...[...body.rows].sort((a, b) =>
        dir * text(a).localeCompare(text(b), undefined, { numeric: true })));
    });
  });
}

/* <select class="gs-select" data-gs-combo>: opens directly below, current value tinted.
   The select stays in the form and keeps its value; without script it works natively. */
let comboId = 0;
function combo(select) {
  const id = `gs-combo-${++comboId}`;
  const wrap = document.createElement("span");
  const button = document.createElement("button");
  const menu = document.createElement("span");
  const label = select.labels?.[0];
  let active = 0;
  wrap.className = "gs-combo";
  button.type = "button";
  button.className = select.className;
  button.id = id;
  button.disabled = select.disabled;
  if (select.hasAttribute("aria-describedby")) button.setAttribute("aria-describedby", select.getAttribute("aria-describedby"));
  button.setAttribute("role", "combobox");
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-controls", `${id}-menu`);
  menu.id = `${id}-menu`;
  menu.className = "gs-combo__menu";
  menu.setAttribute("role", "listbox");
  if (label) {
    label.id ||= `${id}-label`;
    label.htmlFor = id;
    button.setAttribute("aria-labelledby", label.id);
    menu.setAttribute("aria-labelledby", label.id);
  }
  const items = [...select.options].map((option, i) => {
    const item = document.createElement("span");
    item.id = `${id}-${i}`;
    item.textContent = option.textContent;
    item.setAttribute("role", "option");
    item.addEventListener("mousemove", () => highlight(i));
    // Keep focus on the button so blur only means "left the control".
    item.addEventListener("mousedown", (e) => e.preventDefault());
    item.addEventListener("click", () => { choose(i); close(); });
    return item;
  });
  const isOpen = () => !menu.hidden;
  const sync = () => {
    button.textContent = select.selectedOptions[0]?.textContent ?? "";
    items.forEach((item, i) => item.setAttribute("aria-selected", i === select.selectedIndex));
  };
  function highlight(i) {
    active = Math.min(items.length - 1, Math.max(0, i));
    items.forEach((item, n) => item.classList.toggle("is-active", n === active));
    button.setAttribute("aria-activedescendant", items[active].id);
    items[active].scrollIntoView({ block: "nearest" });
  }
  function open() {
    hideTip();
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    highlight(select.selectedIndex);
  }
  function close() {
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-activedescendant");
  }
  function choose(i) {
    if (i === select.selectedIndex) return;
    select.selectedIndex = i;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }
  button.addEventListener("click", () => (isOpen() ? close() : open()));
  button.addEventListener("blur", close);
  button.addEventListener("keydown", (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1, Home: -items.length, End: items.length }[e.key];
    if (by) {
      e.preventDefault();
      if (isOpen()) highlight(active + by); else open();
    } else if (isOpen() && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      choose(active);
      close();
    } else if (isOpen() && e.key === "Escape") {
      e.preventDefault();
      close();
    }
  });
  select.addEventListener("change", sync);
  select.form?.addEventListener("reset", () => setTimeout(sync));
  select.before(wrap);
  menu.append(...items);
  wrap.append(button, menu, select);
  select.hidden = true;
  close();
  sync();
}

/* Mark the original value independently of the moving thumb. */
function slider(el) {
  const min = el.min === "" ? 0 : Number(el.min);
  const max = el.max === "" ? 100 : Number(el.max);
  const value = Number(el.dataset.gsDefault || el.defaultValue || el.value);
  if (max > min && value >= min && value <= max) {
    el.style.setProperty("--gs-default", ((value - min) / (max - min)) * 100 + "%");
  }
}

/* <input data-gs-number inputmode="decimal">: accepts digits and a point only. */
function number(el) {
  el.addEventListener("beforeinput", (e) => {
    if (e.data && /[^0-9.]/.test(e.data)) e.preventDefault();
  });
}

/* <fieldset data-gs-fields>: Up and Down move between its text fields. */
function fields(el) {
  el.addEventListener("keydown", (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const all = [...el.querySelectorAll("input.gs-input:not(:disabled)")];
    const i = all.indexOf(e.target);
    if (!by || i < 0 || e.isComposing) return;
    e.preventDefault();
    all[(i + by + all.length) % all.length].focus();
  });
}

/* <span data-gs-countdown="15">: counts down in seconds, then fires gs-done. */
function countdown(el) {
  const end = Date.now() + Number(el.dataset.gsCountdown) * 1000;
  const tick = () => {
    if (!el.isConnected) return clearInterval(timer);
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    el.textContent = left;
    if (!left) {
      clearInterval(timer);
      el.dispatchEvent(new CustomEvent("gs-done", { bubbles: true }));
    }
  };
  const timer = setInterval(tick, 250);
  tick();
}

// Use the top layer so a tooltip can extend outside a scrolling panel.
let activeTip;
function hideTip() {
  activeTip?.hidePopover();
  activeTip = null;
}
function tooltip(tip) {
  if (!tip.showPopover) return;
  const host = tip.parentElement;
  let timer, held, startX, startY;
  tip.popover = "manual";

  function show(touch) {
    if (activeTip === tip || document.querySelector('.gs-combo > [aria-expanded="true"]')) return;
    hideTip();
    activeTip = tip;
    tip.showPopover();
    const rect = host.getBoundingClientRect();
    const { width, height } = tip.getBoundingClientRect();
    const edge = 5, gap = 8;
    const right = document.documentElement.clientWidth - edge;
    const bottom = document.documentElement.clientHeight - edge;
    // Above on touch, where the finger would cover it.
    const above = touch ? rect.top - gap - height >= edge
      : rect.bottom + gap + height > bottom && rect.top > bottom - rect.bottom;
    const y = above ? rect.top - gap - height : rect.bottom + gap;
    tip.style.left = Math.max(edge, Math.min(rect.left + rect.width / 3, right - width)) + "px";
    tip.style.top = Math.max(edge, Math.min(y, bottom - height)) + "px";
  }
  function hide() {
    if (activeTip === tip) hideTip();
  }
  host.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") show(); });
  host.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") hide(); });
  host.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) show(); });
  host.addEventListener("focusout", hide);
  host.addEventListener("click", hide);

  /* Touch: a long press shows the tip instead of using the control. Links and
     text fields keep the browser's own long press, and sliders can be held. */
  function press() {
    cancel();
    show(true);
    held = activeTip === tip;
  }
  function cancel() {
    clearTimeout(timer);
    timer = null;
  }
  host.addEventListener("touchstart", e => {
    cancel();
    held = false;
    if (e.touches.length > 1 || e.target.closest(
      "a[href], textarea, [contenteditable], input:not([type=checkbox], [type=radio])")) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    timer = setTimeout(press, 500);
  }, { passive: true });
  host.addEventListener("touchmove", e => {
    const { clientX, clientY } = e.touches[0];
    if (Math.hypot(clientX - startX, clientY - startY) > 10) cancel();
  }, { passive: true });
  host.addEventListener("touchcancel", cancel);
  host.addEventListener("touchend", e => {
    cancel();
    // No click follows, so letting go does not use the control.
    if (held && e.cancelable) e.preventDefault();
  });
  // Android sends this for a long press, which would also step a cycle back.
  host.addEventListener("contextmenu", e => {
    if (e.pointerType === "mouse") return;
    if (timer) press();
    if (!held || activeTip !== tip) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}
document.addEventListener("touchstart", hideTip, { capture: true, passive: true });
document.addEventListener("keydown", e => {
  if (activeTip && e.key === "Escape") {
    e.preventDefault();
    hideTip();
  }
});
document.addEventListener("scroll", hideTip, true);
window.addEventListener("resize", hideTip);

function dialog(el) {
  const panel = el.querySelector(":scope > .gs-window") ?? el;
  if (panel.querySelector(".gs-dialog__close")) return;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "gs-btn gs-dialog__close";
  close.setAttribute("aria-label", "Close");
  close.textContent = "×";
  close.addEventListener("click", () => el.close());
  panel.append(close);
}

export function init(root = document) {
  const each = (selector, fn) => root.querySelectorAll(selector).forEach((el) => {
    if (el.gsReady) return;
    el.gsReady = true;
    fn(el);
  });
  each("dialog.gs-dialog:not([data-gs-no-close])", dialog);
  each("button.gs-marquee", el => {
    el.addEventListener("click", () => el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"));
  });
  each("[data-gs-cycle]", cycle);
  each("[data-gs-tri]", tri);
  each("[data-gs-bind]", bind);
  each(".gs-list", list);
  each("select[data-gs-combo]", combo);
  each("input.gs-slider[type=range]", slider);
  each("[data-gs-number]", number);
  each("[data-gs-fields]", fields);
  each("[data-gs-countdown]", countdown);
  each('.gs-tooltip > [role="tooltip"]', tooltip);
}
init();

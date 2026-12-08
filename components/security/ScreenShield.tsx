"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Shield } from "lucide-react";

const FIELD_SELECTOR = "input, textarea, select, [contenteditable='true']";
const TEXT_FIELD_SELECTOR = "input, textarea, [contenteditable='true']";

function isField(target: EventTarget | null, selector: string) {
  return target instanceof Element && Boolean(target.closest(selector));
}

function isSelectInteraction(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest("select")) return true;
  const label = target.closest("label");
  if (!(label instanceof HTMLLabelElement)) return false;
  if (label.control instanceof HTMLSelectElement) return true;
  const controlId = label.getAttribute("for");
  if (!controlId) return false;
  return document.getElementById(controlId) instanceof HTMLSelectElement;
}

function isCaptureShortcut(event: KeyboardEvent) {
  if (event.key === "PrintScreen" || event.code === "PrintScreen" || event.key === "Print") {
    return true;
  }
  const digit = event.code === "Digit3" || event.code === "Digit4" || event.code === "Digit5";
  return event.metaKey && event.shiftKey && digit;
}

export function ScreenShield({ children }: { children: ReactNode }) {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLButtonElement>(null);
  const [shielded, setShielded] = useState(false);
  const selectOpen = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    function engage() {
      const veil = veilRef.current;
      if (veil) veil.dataset.active = "true";
      setShielded(true);
    }

    function onBlur() {
      if (selectOpen.current && !document.hidden) return;
      engage();
    }

    function onVisibility() {
      if (document.hidden) engage();
    }

    function onPointerDown(event: Event) {
      selectOpen.current = isSelectInteraction(event.target);
    }

    function onWindowFocus() {
      selectOpen.current = false;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (isCaptureShortcut(event)) {
        event.preventDefault();
        engage();
        return;
      }

      if (
        event.target instanceof HTMLSelectElement &&
        (event.key === " " ||
          event.key === "Enter" ||
          (event.altKey && (event.key === "ArrowDown" || event.key === "ArrowUp")))
      ) {
        selectOpen.current = true;
      }

      if (isField(event.target, TEXT_FIELD_SELECTOR)) return;
      const shortcut = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (shortcut && (key === "a" || key === "c" || key === "x")) {
        event.preventDefault();
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      if (!isCaptureShortcut(event)) return;
      event.preventDefault();
      engage();
    }

    function onContextMenu(event: Event) {
      if (isField(event.target, FIELD_SELECTOR)) return;
      event.preventDefault();
    }

    function onDragStart(event: DragEvent) {
      if (isField(event.target, TEXT_FIELD_SELECTOR)) return;
      const target = event.target;
      if (target instanceof Element && (target instanceof HTMLImageElement || target.closest("img"))) {
        event.preventDefault();
      }
    }

    function onSelectStart(event: Event) {
      if (isField(event.target, TEXT_FIELD_SELECTOR)) return;
      event.preventDefault();
    }

    function onClipboard(event: Event) {
      if (isField(event.target, TEXT_FIELD_SELECTOR)) return;
      event.preventDefault();
    }

    if (document.hidden) engage();

    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onWindowFocus);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    root.addEventListener("contextmenu", onContextMenu, true);
    root.addEventListener("dragstart", onDragStart, true);
    root.addEventListener("selectstart", onSelectStart, true);
    root.addEventListener("copy", onClipboard, true);
    root.addEventListener("cut", onClipboard, true);

    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onWindowFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      root.removeEventListener("contextmenu", onContextMenu, true);
      root.removeEventListener("dragstart", onDragStart, true);
      root.removeEventListener("selectstart", onSelectStart, true);
      root.removeEventListener("copy", onClipboard, true);
      root.removeEventListener("cut", onClipboard, true);
    };
  }, []);

  useEffect(() => {
    if (!shielded || document.hidden || !document.hasFocus()) return;
    resumeRef.current?.focus({ preventScroll: true });
  }, [shielded]);

  function resume() {
    const veil = veilRef.current;
    if (veil) veil.dataset.active = "false";
    setShielded(false);
  }

  return (
    <div ref={rootRef} className="screen-shield select-none [&_input]:select-text [&_textarea]:select-text">
      <style>{`
        .screen-shield, .screen-shield * { -webkit-touch-callout: none; }
        .screen-shield input,
        .screen-shield textarea,
        .screen-shield [contenteditable="true"] {
          -webkit-user-select: text;
          user-select: text;
          -webkit-touch-callout: default;
        }
        .screen-shield img { -webkit-user-drag: none; }
        .screen-veil[data-active="false"] { display: none !important; }
        .screen-veil[data-active="true"] { display: grid !important; }
      `}</style>

      <div inert={shielded || undefined}>{children}</div>

      <div
        ref={veilRef}
        data-active={shielded ? "true" : "false"}
        role={shielded ? "dialog" : undefined}
        aria-modal={shielded || undefined}
        aria-labelledby={shielded ? titleId : undefined}
        className="screen-veil fixed inset-0 z-[90] place-items-center overflow-hidden bg-[#071318]/95 px-4 backdrop-blur-2xl"
      >
        <div className="pointer-events-none absolute -left-16 top-0 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-lime-400/15 blur-3xl" />
        <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-white/8 p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lime-400 text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.35)]">
            <Shield size={24} />
          </span>
          <p className="mt-5 text-[11px] font-bold tracking-[0.18em] text-emerald-300">PRIVATE BETA</p>
          <h2 id={titleId} className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-white sm:text-2xl">
            Protected Beta Preview — Content Hidden While Inactive
          </h2>
          <button
            ref={resumeRef}
            type="button"
            onClick={resume}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-400 px-4 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.35)] transition hover:bg-lime-300 focus:outline-none focus:ring-2 focus:ring-lime-400/40"
          >
            <Shield size={16} />
            Resume Preview
          </button>
        </div>
      </div>
    </div>
  );
}

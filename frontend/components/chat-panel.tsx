"use client";

import { useEffect, useRef, useState } from "react";
import { TextPair } from "./text-pair";

type ChatCopy = {
  open: string;
  close: string;
  title: string;
  greeting: string;
  placeholder: string;
  send: string;
  thinking: string;
};

export function ChatPanel({ en, fi }: { en: ChatCopy; fi: ChatCopy }) {
  const [open, setOpen] = useState(false);
  const widgetRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const widget = widgetRef.current;
    const footer = document.querySelector<HTMLElement>(".site-footer");
    if (!widget || !footer) return;

    let frame = 0;
    const updatePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const baseBottom =
          Number.parseFloat(
            getComputedStyle(widget).getPropertyValue("--chat-base-bottom"),
          ) || 24;
        const lift = Math.max(
          0,
          window.innerHeight - footer.getBoundingClientRect().top + 14 - baseBottom,
        );
        widget.style.setProperty("--footer-lift", `${lift}px`);
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, []);

  return (
    <aside className="chat-widget" ref={widgetRef}>
      <section
        className="chat-panel"
        id="chat-panel"
        aria-labelledby="chat-title"
        hidden={!open}
      >
        <div className="chat-header">
          <div>
            <p className="chat-overline"><span className="status-dot" /> <TextPair en="Online" fi="Yhdistetty" /></p>
            <h2 id="chat-title"><TextPair en={en.title} fi={fi.title} /></h2>
          </div>
          <button
            className="chat-close"
            type="button"
            aria-label={en.close}
            data-aria-en={en.close}
            data-aria-fi={fi.close}
            onClick={() => setOpen(false)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="chat-log" id="chat-log" aria-live="polite" aria-relevant="additions">
          <div className="chat-greeting">
            <span className="assistant-mark" aria-hidden="true">JP</span>
            <p><TextPair en={en.greeting} fi={fi.greeting} /></p>
          </div>
        </div>

        <form
          className="chat-form"
          data-chat-form
          hx-post="/hx/chat"
          hx-target="#chat-log"
          hx-swap="beforeend"
          hx-indicator="#chat-thinking"
        >
          <input type="hidden" name="lang" value="en" />
          <input type="hidden" name="history" value="[]" />
          <label className="sr-only" htmlFor="chat-message">
            <TextPair en={en.placeholder} fi={fi.placeholder} />
          </label>
          <input
            id="chat-message"
            className="chat-input"
            type="text"
            name="message"
            placeholder={en.placeholder}
            data-placeholder-en={en.placeholder}
            data-placeholder-fi={fi.placeholder}
            autoComplete="off"
            maxLength={2000}
            required
          />
          <button className="chat-send" type="submit">
            <span className="send-label"><TextPair en={en.send} fi={fi.send} /></span>
            <span aria-hidden="true">↑</span>
          </button>
        </form>
        <p className="chat-thinking htmx-indicator" id="chat-thinking" aria-live="polite">
          <TextPair en={en.thinking} fi={fi.thinking} />
        </p>
      </section>

      <button
        className={`chat-toggle${open ? " is-open" : ""}`}
        type="button"
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? en.close : en.open}
        data-chat-toggle
        data-chat-open={String(open)}
        data-open-en={en.open}
        data-open-fi={fi.open}
        data-close-en={en.close}
        data-close-fi={fi.close}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="chat-toggle-icon" aria-hidden="true">{open ? "×" : "✳"}</span>
        <span className="chat-toggle-text"><TextPair en={open ? en.close : en.open} fi={open ? fi.close : fi.open} /></span>
      </button>
    </aside>
  );
}

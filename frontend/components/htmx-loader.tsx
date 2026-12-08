"use client";

import { useEffect } from "react";

export function HtmxLoader() {
  useEffect(() => {
    const saved = document.cookie.match(/(?:^|; )lang=(en|fi)/);
    const lang = saved?.[1] === "fi" ? "fi" : "en";
    document.documentElement.lang = lang;
    let cancelled = false;
    let cleanup = () => {};
    (async () => {
      const htmx = (await import("htmx.org")).default;
      if (cancelled) return;
      (window as Window & { htmx?: typeof htmx }).htmx = htmx;

      const requestProjects = (selectedLang: "en" | "fi") => {
        const grid = document.getElementById("project-grid");
        if (!grid) return;
        htmx.ajax("get", `/hx/projects?lang=${selectedLang}`, {
          source: grid,
          target: grid,
          swap: "innerHTML",
        });
      };

      const onLanguageChange = (event: Event) => {
        const nextLang = (event as CustomEvent<{ lang: "en" | "fi" }>).detail.lang;
        requestProjects(nextLang);
      };
      const onConfigRequest = (event: Event) => {
        if (!(event.target instanceof HTMLElement)) return;
        const form = event.target.closest<HTMLFormElement>("[data-chat-form]");
        if (!form) return;
        const messages = Array.from(
          document.querySelectorAll<HTMLElement>("#chat-log [data-role][data-content]"),
        ).map((node) => ({
          role: node.dataset.role,
          content: node.dataset.content ?? "",
        }));
        const history = form.querySelector<HTMLInputElement>('input[name="history"]');
        if (history) history.value = JSON.stringify(messages);
      };
      const onAfterRequest = (event: Event) => {
        if (!(event.target instanceof HTMLFormElement) || !event.target.matches("[data-chat-form]")) return;
        const input = event.target.querySelector<HTMLInputElement>('input[name="message"]');
        if (input && (event as CustomEvent<{ successful?: boolean }>).detail.successful) {
          input.value = "";
          input.focus();
          const log = document.getElementById("chat-log");
          if (log) log.scrollTop = log.scrollHeight;
        }
      };
      const onResponseError = (event: Event) => {
        if (!(event.target instanceof HTMLElement) || event.target.id !== "project-grid") return;
        const message = document.createElement("p");
        message.className = "fragment-note";
        message.textContent =
          document.documentElement.lang === "fi"
            ? event.target.dataset.errorFi ?? ""
            : event.target.dataset.errorEn ?? "";
        event.target.replaceChildren(message);
      };

      document.body.addEventListener("lang-changed", onLanguageChange);
      document.body.addEventListener("htmx:configRequest", onConfigRequest);
      document.body.addEventListener("htmx:afterRequest", onAfterRequest);
      document.body.addEventListener("htmx:responseError", onResponseError);
      cleanup = () => {
        document.body.removeEventListener("lang-changed", onLanguageChange);
        document.body.removeEventListener("htmx:configRequest", onConfigRequest);
        document.body.removeEventListener("htmx:afterRequest", onAfterRequest);
        document.body.removeEventListener("htmx:responseError", onResponseError);
      };
      htmx.process(document.body);
      requestProjects(document.documentElement.lang === "fi" ? "fi" : "en");
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return null;
}

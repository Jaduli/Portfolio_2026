"use client";

import { useEffect } from "react";

function readLang(): "en" | "fi" {
  return document.documentElement.lang === "fi" ? "fi" : "en";
}

export function applyLanguage(lang: "en" | "fi", refresh: boolean) {
  document.documentElement.lang = lang;
  document.cookie = `lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
  document.querySelectorAll<HTMLButtonElement>("[data-lang-btn]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.langBtn === lang));
    button.classList.toggle("is-active", button.dataset.langBtn === lang);
  });
  document.querySelectorAll<HTMLInputElement>("[data-placeholder-en]").forEach((input) => {
    input.placeholder =
      (lang === "fi" ? input.dataset.placeholderFi : input.dataset.placeholderEn) ?? "";
  });
  document.querySelectorAll<HTMLElement>("[data-aria-en][data-aria-fi]").forEach((element) => {
    element.setAttribute("aria-label", lang === "fi" ? element.dataset.ariaFi ?? "" : element.dataset.ariaEn ?? "");
  });
  const chatToggle = document.querySelector<HTMLButtonElement>("[data-chat-toggle]");
  if (chatToggle) {
    const open = chatToggle.dataset.chatOpen === "true";
    const label = open
      ? lang === "fi" ? chatToggle.dataset.closeFi : chatToggle.dataset.closeEn
      : lang === "fi" ? chatToggle.dataset.openFi : chatToggle.dataset.openEn;
    if (label) chatToggle.setAttribute("aria-label", label);
  }
  document.querySelectorAll<HTMLInputElement>('[data-chat-form] input[name="lang"]').forEach((input) => {
    input.value = lang;
  });
  const group = document.getElementById("language-toggle");
  if (group) {
    group.setAttribute("aria-label", lang === "fi" ? "Kieli" : "Language");
  }
  if (!refresh) return;
  document.querySelectorAll("#chat-log [data-role]").forEach((node) => node.remove());
  document.body.dispatchEvent(new CustomEvent("lang-changed", { detail: { lang } }));
}

export function LanguageToggle() {
  useEffect(() => {
    const saved = document.cookie.match(/(?:^|; )lang=(en|fi)/);
    applyLanguage(saved?.[1] === "fi" ? "fi" : readLang(), false);
  }, []);

  return (
    <div
      id="language-toggle"
      role="group"
      aria-label="Language"
      className="flex rounded-full border border-white/15 bg-white/5 p-1 text-xs font-semibold tracking-[0.14em]"
    >
      <button
        type="button"
        data-lang-btn="fi"
        className="cursor-pointer rounded-full px-3 py-1.5 transition"
        onClick={() => applyLanguage("fi", true)}
      >
        FI
      </button>
      <button
        type="button"
        data-lang-btn="en"
        aria-pressed="true"
        className="is-active cursor-pointer rounded-full px-3 py-1.5 transition"
        onClick={() => applyLanguage("en", true)}
      >
        EN
      </button>
    </div>
  );
}

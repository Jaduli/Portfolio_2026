import json
import os
from pathlib import Path

import requests
from dotenv import load_dotenv
from flask import Flask, render_template, request

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")

app = Flask(__name__, template_folder=str(ROOT / "templates"))
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024


def selected_language() -> str:
    lang = request.values.get("lang", "en")
    return lang if lang in ("en", "fi") else "en"


def load_projects() -> list[dict]:
    raw = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))
    if not isinstance(raw, list):
        raise ValueError("projects.json must contain a list")
    projects = []
    for project in raw:
        if not isinstance(project, dict):
            continue
        image = project.get("image", "")
        if not isinstance(image, str) or not (
            image.startswith("/") or image.startswith("https://")
        ):
            image = "/placeholders/project-study-planner.svg"
        projects.append({**project, "image": image})
    return projects


def clean_history(raw: str) -> list[dict[str, str]]:
    try:
        data = json.loads(raw) if raw else []
    except json.JSONDecodeError:
        return []
    if not isinstance(data, list):
        return []
    cleaned: list[dict[str, str]] = []
    for item in data[-8:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str):
            continue
        text = " ".join(content.split())
        if not text:
            continue
        cleaned.append({"role": role, "content": text[:2000]})
    return cleaned


def system_prompt(lang: str) -> str:
    persona = (ROOT / "persona.md").read_text(encoding="utf-8").strip()
    language_name = "Finnish" if lang == "fi" else "English"
    return (
        f"{persona}\n\n"
        f"The user's selected language is {language_name}. Reply only in {language_name}. "
        "Speak in the first person as the person described in the profile. "
        "Keep the answer to one short paragraph unless the visitor asks for more detail."
    )


def error_reply(lang: str) -> str:
    if lang == "fi":
        return "En saanut vastausta kielimallilta juuri nyt. Yritä hetken päästä uudelleen."
    return "I could not reach the language model just now. Please try again in a moment."


def empty_reply(lang: str) -> str:
    if lang == "fi":
        return "Kirjoita ensin kysymys."
    return "Write a question first."


def chat_endpoint(url: str) -> str:
    trimmed = url.strip().rstrip("/")
    if trimmed.endswith("/v1"):
        return f"{trimmed}/chat/completions"
    return trimmed


def extract_reply(payload: dict) -> str:
    content = payload["choices"][0]["message"]["content"]
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        parts: list[str] = []
        for part in content:
            if isinstance(part, str):
                parts.append(part)
            elif isinstance(part, dict) and isinstance(part.get("text"), str):
                parts.append(part["text"])
        text = "\n".join(parts).strip()
        if text:
            return text
    raise ValueError("Chat response did not include text")


def ask_model(lang: str, message: str, history: list[dict[str, str]]) -> str:
    api_url = os.environ.get("API_URL", "").strip()
    api_key = os.environ.get("API_KEY", "").strip()
    if not api_url or not api_key:
        return "No API key is configured yet. Add API_URL and API_KEY to backend/.env."

    model = os.environ.get("API_MODEL", "").strip() or "gpt-4o-mini"
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt(lang)},
            *history,
            {"role": "user", "content": message},
        ],
        "max_completion_tokens": 1000,
        "max_tokens": 1000
    }
    try:
        response = requests.post(
            chat_endpoint(api_url),
            json=payload,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            timeout=45,
        )
        response.raise_for_status()
        reply = extract_reply(response.json())
    except (requests.RequestException, ValueError, KeyError, TypeError, IndexError):
        app.logger.exception("Chat API request failed")
        return error_reply(lang)
    return reply or error_reply(lang)


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/hx/projects")
def projects():
    lang = selected_language()
    try:
        items = load_projects()
    except (OSError, json.JSONDecodeError, ValueError):
        app.logger.exception("Could not read projects.json")
        error = (
            "Projektien lataaminen epäonnistui."
            if lang == "fi"
            else "Projects could not be loaded."
        )
        return render_template(
            "fragments/projects.html",
            projects=[],
            lang=lang,
            error=error,
        ), 500
    return render_template("fragments/projects.html", projects=items, lang=lang)


@app.post("/hx/chat")
def chat():
    lang = selected_language()
    message = " ".join(request.form.get("message", "").split())[:2000]
    if not message:
        return render_template(
            "fragments/chat_turn.html",
            message="",
            reply=empty_reply(lang),
        )
    history = clean_history(request.form.get("history", ""))
    reply = ask_model(lang, message, history)
    return render_template(
        "fragments/chat_turn.html",
        message=message,
        reply=reply,
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)

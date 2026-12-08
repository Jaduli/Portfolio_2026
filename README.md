# My 2026 Portfolio

This project is intended to be a personal portfolio built with the help of agentic software, specifically Grok Build (formerly Cursor) for the base and design, and Microsoft Copilot for the final implementation. The app has been built based on personal guidance and prompting for the layout, tech stack, features, and UI/UX design.

The site can be used in English and Finnish. Its frontend uses Next.js, React, and Tailwind CSS. A separate Flask backend is used to connect to an OpenAI-compatible API for the chat-feature of the application. The API key remains on the backend.

The page includes a hero profile, HTMX-loaded project cards, interests and future-project ideas, scroll reveal effects, a language switch, and a chat panel.

## Repository layout

```text
backend/
  app.py                 Flask app and portfolio endpoints
  data/projects.json     Project card content
  persona.md             Profile used to answer assistant questions
  templates/             HTML fragments returned by Flask
  .env.example           Chat API configuration
frontend/
  app/                   Next.js routes and global styles
  components/            Shared React components
  messages/              English and Finnish interface copy
  public/images/         Local images for the site
```

## Run locally

You need Node.js with npm and Python 3 installed.

### Start the frontend

In PowerShell, from the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Next.js development server rewrites `/hx/*` requests to the Flask server at `http://localhost:5000`.

### Start the backend

In a second PowerShell window, from the repository root:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

The Flask server runs at `http://127.0.0.1:5000`. You can check it is running by opening [http://127.0.0.1:5000/health](http://127.0.0.1:5000/health), which should return `{"ok": true}`.

The backend exposes:

- `GET /hx/projects` — returns the project HTML fragment, using the `lang` query parameter (`en` or `fi`).
- `POST /hx/chat` — returns a chat-turn HTML fragment. It accepts form fields `message`, `lang`, and optional JSON `history`.

The browser sends fragment requests to the Next.js origin; the rewrite forwards them to Flask. Flask reads `backend/.env`, project data, and the assistant persona.

## Deploy on Vercel

The root `vercel.json` defines two services: `frontend` (Next.js) and `backend` (Flask). Public `/hx/*` requests are routed to Flask; all other paths go to Next.js. The backend health endpoint is not exposed by the public rewrites.

For local development with the Vercel service routing, install the Vercel CLI and run `vercel dev` from the repository root. The Next.js localhost rewrite is used only outside Vercel, for the two-process development setup above.

Configure `API_URL`, `API_KEY`, and optionally `API_MODEL` as environment variables for the backend service in Vercel. Do not expose the API key to the frontend.

## Configure the optional chat assistant

The chat endpoint works without an API key by returning a sample-profile response. To connect it to an OpenAI-compatible chat-completions service, set the values in `backend/.env`:

```dotenv
API_URL=https://api.openai.com/v1
API_KEY=your-api-key
API_MODEL=gpt-4o-mini
```

`API_URL` can be either the base URL ending in `/v1` or the full `/chat/completions` URL.

## License

See [LICENSE](LICENSE).

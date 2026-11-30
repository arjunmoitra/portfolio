# Arjun Moitra — Portfolio

A fast, dependency-free portfolio site: pure HTML / CSS / JS, no build step.

## Run it locally

```bash
cd portfolio
python3 -m http.server 4173
# open http://localhost:4173
```

Or just double-click `index.html`.

## Deploy for free

- **GitHub Pages** — push this folder to a repo, enable Pages in settings.
- **Netlify / Vercel** — drag-and-drop the `portfolio` folder onto their dashboard.

## One thing left to add

Drop your resume PDF into this folder as `resume.pdf` — the nav's Resume link points to `/resume.pdf`.

## Signature features

- **⌘K command palette** — Cmd/Ctrl+K anywhere (or the `⌘K` button in the nav): jump to sections, open resume, copy email, open GitHub/LinkedIn.
- **Interactive terminal** — the featured project's terminal accepts real commands: `help`, `whoami`, `projects`, `resume`, `clear`, and a hidden `sudo hire-arjun`.
- **AI agent chat** — a FastAPI + LangGraph backend (see `../portfolio-agent`) that answers questions over the projects, resume, and GitHub; the widget falls back to an offline note when that backend isn't deployed.

## Where things live

- All content (bio, projects, experience, skills) is in `index.html`, organized by section comments.
- Colors, fonts, and spacing are CSS variables in the `:root` block at the top of `styles.css`.
- Animations (particle network, scroll reveals, tilt, magnetic buttons) are in `script.js`.
- Social links point to github.com/arjunmoitra and linkedin.com/in/arjun-moitra — tweak in `index.html` if your handles differ.

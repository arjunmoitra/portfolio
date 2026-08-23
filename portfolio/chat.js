/* Portfolio chat agent widget. Talks to the FastAPI + LangGraph backend. */

(() => {
  const API_BASE = window.CHAT_API_BASE || "http://localhost:8000";

  /* ---------- build DOM ---------- */
  const root = document.createElement("div");
  root.innerHTML = `
    <button class="chat-fab" id="chatFab" type="button" aria-label="Ask the AI agent">
      <span class="chat-fab__icon">◆</span>
      <span class="chat-fab__label">Ask my agent</span>
      <span class="chat-fab__status is-offline" id="chatStatusDot" aria-hidden="true"></span>
    </button>
    <section class="chat-panel" id="chatPanel" hidden aria-label="AI chat">
      <header class="chat-panel__head">
        <div>
          <b>Arjun's agent</b>
          <span class="chat-panel__sub" id="chatSub">LangGraph · routes tools per question</span>
        </div>
        <button class="chat-panel__close" id="chatClose" type="button" aria-label="Close chat">✕</button>
      </header>
      <div class="chat-panel__body" id="chatBody">
        <div class="chat-msg chat-msg--bot chat-msg--offline-note" id="offlineNote" hidden>
          Heads up, this agent's backend is not deployed yet, so it will not respond right now.
          It runs fully locally while I finish hosting it. Feel free to look around, and reach
          Arjun directly at arjunmoitra62@gmail.com in the meantime.
        </div>
        <div class="chat-msg chat-msg--bot">Hi, I am an agentic assistant with tools over Arjun's projects, resume, GitHub, and the web. Try: <em>which project used SMOTE?</em> or <em>what are the stars on the ITA Chatbot repo?</em></div>
      </div>
      <form class="chat-panel__input" id="chatForm">
        <input id="chatInput" type="text" autocomplete="off" maxlength="500"
               placeholder="Ask about Arjun's work…" aria-label="Message" />
        <button class="btn btn--primary chat-send" type="submit">Send</button>
      </form>
    </section>`;
  document.body.appendChild(root);

  const fab = document.getElementById("chatFab");
  const panel = document.getElementById("chatPanel");
  const body = document.getElementById("chatBody");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const statusDot = document.getElementById("chatStatusDot");
  const sub = document.getElementById("chatSub");
  const offlineNote = document.getElementById("offlineNote");
  const history = [];
  let busy = false;
  let online = false;

  const open = () => { panel.hidden = false; fab.classList.add("is-hidden"); input.focus(); };
  const close = () => { panel.hidden = true; fab.classList.remove("is-hidden"); };
  fab.addEventListener("click", open);
  document.getElementById("chatClose").addEventListener("click", close);
  window.openChat = open;

  /* Live backend check — flips the "offline" notice off automatically once deployed. */
  (async () => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(`${API_BASE}/api/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      online = res.ok;
    } catch {
      online = false;
    }
    statusDot.classList.toggle("is-offline", !online);
    statusDot.classList.toggle("is-online", online);
    offlineNote.hidden = online;
    sub.textContent = online
      ? "LangGraph · routes tools per question"
      : "LangGraph · currently offline (local only)";
  })();

  const scroll = () => { body.scrollTop = body.scrollHeight; };

  const addMsg = (cls, text) => {
    const el = document.createElement("div");
    el.className = `chat-msg ${cls}`;
    el.textContent = text;
    body.appendChild(el);
    scroll();
    return el;
  };

  const addSteps = (steps) => {
    if (!steps || !steps.length) return;
    const wrap = document.createElement("div");
    wrap.className = "chat-steps";
    steps.forEach((s) => {
      const chip = document.createElement("span");
      chip.textContent = `${s.tool}(${s.input})`;
      wrap.appendChild(chip);
    });
    body.appendChild(wrap);
    scroll();
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    busy = true;
    input.value = "";
    addMsg("chat-msg--user", text);

    const thinking = addMsg("chat-msg--bot chat-msg--thinking", "thinking · routing tools…");

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => ({}));
        throw new Error(detail.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      thinking.remove();
      addSteps(data.steps);
      addMsg("chat-msg--bot", data.answer);
      history.push({ role: "user", content: text }, { role: "assistant", content: data.answer });
      if (history.length > 12) history.splice(0, history.length - 12);
    } catch (err) {
      thinking.remove();
      addMsg(
        "chat-msg--bot chat-msg--error",
        `The agent is offline right now (${err.message}). ` +
        "You can still reach Arjun at arjunmoitra62@gmail.com."
      );
    } finally {
      busy = false;
      input.focus();
    }
  });
})();

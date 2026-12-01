/* Arjun Moitra — portfolio interactions */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

/* ---------- particle network (hero) ---------- */
(() => {
  const canvas = document.getElementById("net");
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext("2d");

  let w, h, particles;
  const mouse = { x: null, y: null };
  const DENSITY = 14000; // px² per particle
  const LINK_DIST = 130;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(140, Math.floor((w * h) / DENSITY));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      // gentle attraction to cursor
      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 160 * 160 && d2 > 400) {
          p.x += dx * 0.0012;
          p.y += dy * 0.0012;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(140, 150, 255, 0.55)";
      ctx.fill();
    }

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK_DIST) {
          const alpha = (1 - dist / LINK_DIST) * 0.28;
          ctx.strokeStyle = `rgba(124, 108, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(step);
  }

  canvas.parentElement.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.parentElement.addEventListener("pointerleave", () => {
    mouse.x = mouse.y = null;
  });

  window.addEventListener("resize", resize);
  resize();
  step();
})();

/* ---------- scroll reveal ---------- */
(() => {
  const revealEls = document.querySelectorAll(".reveal, .project__visual");
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
})();

/* ---------- animated counters ---------- */
(() => {
  const counters = document.querySelectorAll("[data-count]");
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1600;
        const start = performance.now();
        (function tick(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          el.textContent = Math.round(target * eased).toLocaleString();
          if (t < 1) requestAnimationFrame(tick);
        })(start);
        io.unobserve(el);
      }
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => io.observe(el));
})();

/* ---------- nav scroll state + progress bar ---------- */
(() => {
  const nav = document.getElementById("nav");
  const bar = document.getElementById("progress");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();

/* ---------- scrollspy: highlight active nav section ---------- */
(() => {
  const links = new Map(
    [...document.querySelectorAll('.nav__links a[href^="#"]')]
      .filter((a) => a.hash && a.hash !== "#top" && !a.classList.contains("nav__cta"))
      .map((a) => [a.hash.slice(1), a])
  );
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = links.get(entry.target.id);
        if (!link) continue;
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.remove("is-active"));
          link.classList.add("is-active");
        }
      }
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  links.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) io.observe(section);
  });
})();

/* ---------- mobile menu ---------- */
(() => {
  const burger = document.getElementById("burger");
  const menu = document.getElementById("mobileMenu");
  const toggle = (open) => {
    burger.classList.toggle("is-open", open);
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => toggle(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
})();

/* ---------- custom cursor ---------- */
(() => {
  if (isTouch || prefersReducedMotion) return;
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  let x = -100, y = -100, rx = -100, ry = -100;

  window.addEventListener("pointermove", (e) => {
    x = e.clientX;
    y = e.clientY;
    dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  });

  (function follow() {
    rx += (x - rx) * 0.16;
    ry += (y - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  })();

  document.querySelectorAll("a, button, .skill-card, .project-card, .project__visual").forEach((el) => {
    el.addEventListener("pointerenter", () => ring.classList.add("is-hover"));
    el.addEventListener("pointerleave", () => ring.classList.remove("is-hover"));
  });
})();

/* ---------- magnetic buttons ---------- */
(() => {
  if (isTouch || prefersReducedMotion) return;
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left - rect.width / 2;
      const my = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${mx * 0.18}px, ${my * 0.28}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
})();

/* ---------- 3D tilt on project visuals ---------- */
(() => {
  if (isTouch || prefersReducedMotion) return;
  document.querySelectorAll("[data-tilt]").forEach((wrap) => {
    const card = wrap.querySelector(".project__visual");
    wrap.addEventListener("pointermove", (e) => {
      const rect = wrap.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 10}deg)`;
    });
    wrap.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
})();

/* ---------- toast ---------- */
const showToast = (() => {
  const toast = document.getElementById("toast");
  let timer;
  return (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("is-shown"), 2200);
  };
})();

/* ---------- interactive terminal ---------- */
(() => {
  const term = document.getElementById("term");
  const body = document.getElementById("termBody");
  const input = document.getElementById("termInput");
  if (!term || !body || !input) return;

  const promptLine = input.closest(".term-promptline");

  const print = (html, cls = "") => {
    const p = document.createElement("p");
    p.className = `tline term-out ${cls}`;
    p.innerHTML = html;
    body.insertBefore(p, promptLine);
  };

  const goTo = (id) => {
    print(`<span class="hl">→</span> navigating to <span class="hl">#${id}</span>…`);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 350);
  };

  const commands = {
    help: () =>
      print(
        [
          "available commands",
          "  <span class='hl'>about · projects · skills · experience · contact</span>  jump to a section",
          "  <span class='hl'>resume</span>  open my resume        <span class='hl'>github · linkedin · email</span>  reach me",
          "  <span class='hl'>whoami</span>  who is this guy       <span class='hl'>clear</span>  wipe the screen",
        ].join("\n")
      ),
    whoami: () =>
      print(
        "Arjun Moitra, full stack software engineer. Guelph (4.0), CS @ IIIT Delhi.\nOpen to full time, freelance, and contract work across Canada."
      ),
    about: () => goTo("about"),
    projects: () => goTo("projects"),
    skills: () => goTo("skills"),
    experience: () => goTo("experience"),
    contact: () => goTo("contact"),
    resume: () => {
      print("<span class='hl'>→</span> opening resume.pdf…");
      window.open("/resume.pdf", "_blank");
    },
    github: () => {
      print("<span class='hl'>→</span> opening GitHub…");
      window.open("https://github.com/arjunmoitra", "_blank");
    },
    linkedin: () => {
      print("<span class='hl'>→</span> opening LinkedIn…");
      window.open("https://www.linkedin.com/in/arjun-moitra-568068278/", "_blank");
    },
    email: () => {
      print("<span class='hl'>→</span> composing email…");
      window.location.href = "mailto:arjunmoitra62@gmail.com";
    },
    "sudo hire-arjun": () => {
      print("<span class='ok'>✓</span> permission granted. excellent decision, composing offer email…");
      setTimeout(() => (window.location.href = "mailto:arjunmoitra62@gmail.com?subject=Let's%20talk"), 900);
    },
    clear: () => {
      body.querySelectorAll(".tline:not(.term-promptline)").forEach((el) => el.remove());
    },
  };

  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    print(`<b>$</b> ${raw.replace(/</g, "&lt;")}`);
    const cmd = raw.toLowerCase();
    if (commands[cmd]) commands[cmd]();
    else print(`<span class="err">command not found:</span> ${cmd.replace(/</g, "&lt;")}, try <span class="hl">help</span>`);
    body.scrollTop = body.scrollHeight;
  });

  term.addEventListener("click", () => {
    if (!window.getSelection()?.toString()) input.focus();
  });
})();

/* ---------- fake review scorer (toy heuristic demo) ---------- */
(() => {
  const ta = document.getElementById("reviewInput");
  const scoreBtn = document.getElementById("scoreBtn");
  const sampleBtn = document.getElementById("sampleBtn");
  const result = document.getElementById("demoResult");
  const gauge = document.getElementById("gaugeFill");
  const scoreVal = document.getElementById("scoreVal");
  const verdictText = document.getElementById("verdictText");
  const signalList = document.getElementById("signalList");
  if (!ta || !scoreBtn) return;

  const SUPERLATIVES = /\b(amazing|incredible|best|perfect|awesome|unbelievable|flawless|life[- ]changing|game[- ]changer|phenomenal|magical|must[- ]have|must[- ]buy)\b/gi;
  const HYPE_PHRASES = [
    "highly recommend", "five stars", "5 stars", "changed my life", "do yourself a favor",
    "buy it now", "you won't regret", "trust me", "hands down", "look no further",
  ];

  const samples = [
    "This product is AMAZING!!! Absolutely the BEST purchase of my life, perfect in every way!!! Changed my life, five stars, highly recommend, buy it now, you won't regret it!!!",
    "Bought this kettle in March. The lid hinge feels a bit loose and it takes about 4 minutes to boil a full litre, but the auto shut-off works and it's quiet. Fine for the price, though I'd look at the 1.7L model if you make tea for more than two people.",
  ];
  let sampleIdx = 0;

  const analyze = (text) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const n = Math.max(words.length, 1);
    const signals = [];
    let score = 18;

    const bangs = (text.match(/!/g) || []).length;
    if (bangs / n > 0.08) { score += Math.min(20, bangs * 3); signals.push(["exclamation overload", "+" + Math.min(20, bangs * 3)]); }

    const supers = (text.match(SUPERLATIVES) || []).length;
    if (supers > 0) { const pts = Math.min(24, supers * 6); score += pts; signals.push(["superlative stacking ×" + supers, "+" + pts]); }

    const caps = words.filter((w) => /^[A-Z]{3,}!*$/.test(w)).length;
    if (caps > 0) { const pts = Math.min(15, caps * 5); score += pts; signals.push(["ALL-CAPS shouting", "+" + pts]); }

    const lower = text.toLowerCase();
    const hype = HYPE_PHRASES.filter((p) => lower.includes(p)).length;
    if (hype > 0) { const pts = Math.min(22, hype * 8); score += pts; signals.push(["stock hype phrases ×" + hype, "+" + pts]); }

    const unique = new Set(words.map((w) => w.toLowerCase())).size;
    if (n > 12 && unique / n < 0.6) { score += 12; signals.push(["repetitive wording", "+12"]); }

    if (n < 10) { score += 10; signals.push(["suspiciously short", "+10"]); }

    if (/\d/.test(text)) { score -= 12; signals.push(["specific details (numbers)", "−12", "calm"]); }
    if (/\b(but|though|however|although)\b/i.test(text)) { score -= 14; signals.push(["balanced criticism", "−14", "calm"]); }
    if (n > 40 && supers === 0 && bangs <= 1) { score -= 8; signals.push(["measured tone", "−8", "calm"]); }

    return { score: Math.max(3, Math.min(97, Math.round(score))), signals };
  };

  scoreBtn.addEventListener("click", () => {
    const text = ta.value.trim();
    if (!text) { showToast("Paste a review first, or hit Sample"); return; }
    const { score, signals } = analyze(text);

    result.hidden = false;
    gauge.style.width = `${score}%`;
    verdictText.textContent =
      score < 35 ? "reads genuine" : score < 65 ? "somewhat suspicious" : "reads like a bot wrote it";

    const start = performance.now();
    (function tick(now) {
      const t = Math.min((now - start) / 900, 1);
      scoreVal.textContent = `${Math.round(score * (1 - Math.pow(1 - t, 3)))}% fake`;
      if (t < 1) requestAnimationFrame(tick);
    })(start);

    signalList.innerHTML = "";
    (signals.length ? signals : [["no strong signals either way", "±0", "calm"]]).forEach(([label, pts, calm]) => {
      const li = document.createElement("li");
      if (calm) li.classList.add("calm");
      li.textContent = `${label} ${pts}`;
      signalList.appendChild(li);
    });
  });

  sampleBtn.addEventListener("click", () => {
    ta.value = samples[sampleIdx % samples.length];
    sampleIdx++;
    scoreBtn.click();
  });
})();

/* ---------- command palette (⌘K) ---------- */
(() => {
  const palette = document.getElementById("palette");
  const backdrop = document.getElementById("paletteBackdrop");
  const input = document.getElementById("paletteInput");
  const list = document.getElementById("paletteList");
  const hint = document.getElementById("paletteHint");
  if (!palette || !input || !list) return;

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const actions = [
    { icon: "01", label: "Go to About", hint: "section", run: () => goTo("about") },
    { icon: "02", label: "Go to Projects", hint: "section", run: () => goTo("projects") },
    { icon: "03", label: "Go to Experience", hint: "section", run: () => goTo("experience") },
    { icon: "04", label: "Go to Skills", hint: "section", run: () => goTo("skills") },
    { icon: "@", label: "Go to Contact", hint: "section", run: () => goTo("contact") },
    { icon: "↗", label: "Open resume", hint: "pdf", run: () => window.open("/resume.pdf", "_blank") },
    { icon: "⎘", label: "Copy email address", hint: "clipboard", run: async () => {
        try { await navigator.clipboard.writeText("arjunmoitra62@gmail.com"); showToast("Copied arjunmoitra62@gmail.com"); }
        catch { window.location.href = "mailto:arjunmoitra62@gmail.com"; }
      } },
    { icon: "✉", label: "Send me an email", hint: "mailto", run: () => (window.location.href = "mailto:arjunmoitra62@gmail.com") },
    { icon: "◷", label: "Book a short chat", hint: "20 min", run: () => window.open("https://script.google.com/macros/s/AKfycbwbEADWw0DJCuIdxnJRUx_KcKzkI6wEqyLhfUYt0cmlGl9OZXAkN8xAOmgLjNsBwbPP5Q/exec", "_blank") },
    { icon: "gh", label: "Open GitHub", hint: "new tab", run: () => window.open("https://github.com/arjunmoitra", "_blank") },
    { icon: "in", label: "Open LinkedIn", hint: "new tab", run: () => window.open("https://www.linkedin.com/in/arjun-moitra-568068278/", "_blank") },
    { icon: "◆", label: "Chat with Pip", hint: "agent", run: () => {
        if (typeof window.openChat === "function") window.openChat();
      } },
    { icon: "$", label: "Play with the terminal", hint: "easter egg", run: () => {
        goTo("projects");
        setTimeout(() => document.getElementById("termInput")?.focus({ preventScroll: true }), 700);
      } },
  ];

  let filtered = actions;
  let active = 0;

  const render = () => {
    list.innerHTML = "";
    if (!filtered.length) {
      const li = document.createElement("li");
      li.className = "palette__empty";
      li.textContent = "No matches. Try resume or email";
      list.appendChild(li);
      return;
    }
    filtered.forEach((a, i) => {
      const li = document.createElement("li");
      li.className = i === active ? "is-active" : "";
      li.innerHTML = `<span class="plabel"><span class="picon">${a.icon}</span>${a.label}</span><span class="phint">${a.hint}</span>`;
      li.addEventListener("click", () => { close(); a.run(); });
      li.addEventListener("pointerenter", () => { active = i; render(); });
      list.appendChild(li);
    });
    list.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
  };

  const open = () => {
    palette.hidden = false;
    document.body.style.overflow = "hidden";
    input.value = "";
    filtered = actions; active = 0;
    render();
    input.focus();
  };
  const close = () => {
    palette.hidden = true;
    document.body.style.overflow = "";
  };

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = actions.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
    active = 0;
    render();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, filtered.length - 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); render(); }
    else if (e.key === "Enter" && filtered[active]) { close(); filtered[active].run(); }
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.hidden ? open() : close(); }
    else if (e.key === "Escape" && !palette.hidden) close();
  });

  backdrop.addEventListener("click", close);
  hint?.addEventListener("click", open);
})();

/* ---------- spotlight on skill cards ---------- */
(() => {
  if (isTouch) return;
  document.querySelectorAll(".skill-card, .project-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });
})();

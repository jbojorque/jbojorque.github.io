// Entry point. Plain scripts, no build step: works on GitHub Pages and when
// index.html is opened straight from disk.
(function () {

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Toast ---------- */
const toastEl = $(".toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

/* ---------- Theme (with View Transitions circle reveal) ---------- */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {}
  $('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#070a13" : "#f6f7fb");
}
function toggleTheme(x = innerWidth / 2, y = 0) {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  if (!document.startViewTransition || reduceMotion) return setTheme(next);
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme(next)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}
let savedTheme = null;
try {
  savedTheme = localStorage.getItem("theme");
} catch {}
if (!savedTheme && matchMedia("(prefers-color-scheme: light)").matches) {
  document.documentElement.dataset.theme = "light";
}
$(".theme-toggle").addEventListener("click", (e) => {
  const b = e.currentTarget.getBoundingClientRect();
  toggleTheme(b.left + b.width / 2, b.top + b.height / 2);
});

/* ---------- Header: scrolled state + mobile menu ---------- */
const header = $(".site-header");
const onScroll = () => header.classList.toggle("scrolled", scrollY > 20);
onScroll();
addEventListener("scroll", onScroll, { passive: true });

const navToggle = $(".nav-toggle");
const nav = $(".site-nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
$$(".nav-list a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* ---------- Active nav link (scroll spy) ---------- */
const links = new Map($$(".nav-list a").map((a) => [a.getAttribute("href").slice(1), a]));
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.remove("active"));
      links.get(en.target.id)?.classList.add("active");
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
["top", ...links.keys()].forEach((id) => {
  const s = document.getElementById(id);
  if (s) spy.observe(s);
});

/* ---------- Reveal on scroll + counters + rings ---------- */
function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) return (el.textContent = target);
  const t0 = performance.now();
  const dur = 1400;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Stagger siblings
$$(".cards, .bento, .timeline, .rings").forEach((group) =>
  $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", `${i * 0.08}s`))
);
$$(".hero .reveal").forEach((el, i) => el.style.setProperty("--d", `${0.1 + i * 0.1}s`));

const revealer = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("in");
      $$("[data-count]", el).forEach(countUp);
      $$(".ring", el).forEach((r) => r.classList.add("in"));
      revealer.unobserve(el);
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
$$(".reveal").forEach((el) => revealer.observe(el));

/* ---------- Typewriter role ---------- */
const typed = $(".typed");
if (typed && !reduceMotion) {
  const words = JSON.parse(typed.dataset.words);
  let w = 0;
  let i = words[0].length;
  let deleting = true;
  const tick = () => {
    const word = words[w];
    i += deleting ? -1 : 1;
    typed.textContent = word.slice(0, i);
    let delay = deleting ? 45 : 85;
    if (!deleting && i === word.length) {
      deleting = true;
      delay = 2200;
    } else if (deleting && i === 0) {
      deleting = false;
      w = (w + 1) % words.length;
      delay = 350;
    }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2600);
}

/* ---------- Pointer effects (desktop only) ---------- */
if (finePointer && !reduceMotion) {
  const glow = $(".cursor-glow");
  addEventListener(
    "pointermove",
    (e) => {
      glow.style.setProperty("--mx", `${e.clientX}px`);
      glow.style.setProperty("--my", `${e.clientY}px`);
    },
    { passive: true }
  );

  // Spotlight follows mouse within each card
  $$(".spotlight").forEach((el) =>
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
    })
  );

  // 3D tilt
  $$(".tilt").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });

  // Magnetic buttons
  $$(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });
}

/* ---------- Copy email ---------- */
async function copyEmail() {
  const email = $(".copy-email").dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    toast("Email copied to clipboard ✓");
  } catch {
    location.href = `mailto:${email}`;
  }
}
$(".copy-email").addEventListener("click", copyEmail);

/* ---------- Contact form: send without leaving the page ---------- */
const form = $(".contact-form");
const statusEl = $(".form-status");
if (form && window.fetch) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Sending…";
    statusEl.className = "form-status";
    statusEl.textContent = "";
    try {
      const res = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === "false") throw new Error(data.message || "Send failed");
      form.reset();
      statusEl.classList.add("ok");
      statusEl.textContent = "✓ Thanks! Your message was sent. I'll get back to you soon.";
      toast("Message sent ✓");
    } catch (err) {
      statusEl.classList.add("err");
      statusEl.textContent = "Sorry, that didn't go through. Please email me directly at bojorquejester@gmail.com.";
    } finally {
      btn.disabled = false;
      btn.innerHTML = label;
    }
  });
}

// Fallback path (no JS fetch): FormSubmit redirects back with ?sent=1
if (new URLSearchParams(location.search).has("sent")) {
  toast("Message sent ✓ Thanks!");
  history.replaceState(null, "", location.pathname + location.hash);
}

/* ---------- Footer year ---------- */
$("#year").textContent = new Date().getFullYear();

/* ---------- Modules ---------- */
window.initTerminal && window.initTerminal({ toggleTheme, copyEmail, toast });
if (!reduceMotion && window.initBackground) window.initBackground($(".hero-canvas"));
document.documentElement.classList.add("js-ready");
})();

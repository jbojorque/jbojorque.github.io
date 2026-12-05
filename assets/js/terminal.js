(function () {
// A small interactive terminal visitors can type into.
// To change what it says, edit the COMMANDS object below.

const PROFILE = {
  name: "Jester Bojorque",
  role: "Software Developer & AI Engineer",
  location: "Cebu, Philippines",
  email: "bojorquejester@gmail.com",
  github: "https://github.com/jbojorque",
};

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function initTerminal({ toggleTheme, copyEmail }) {
  const root = document.getElementById("terminal");
  if (!root) return;
  const screen = root.querySelector(".terminal-screen");
  const form = root.querySelector(".terminal-input");
  const input = root.querySelector("input");
  const history = [];
  let hIdx = 0;

  const print = (html = "", cls = "") => {
    const p = document.createElement("p");
    p.className = `ln ${cls}`.trim();
    p.innerHTML = html;
    screen.appendChild(p);
    screen.scrollTop = screen.scrollHeight;
  };
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const COMMANDS = {
    help: {
      desc: "list available commands",
      run: () => {
        print('<span class="t-dim">Available commands:</span>');
        Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .forEach(([k, c]) => print(`  <span class="t-key">${k.padEnd(9)}</span> ${c.desc}`));
      },
    },
    whoami: {
      desc: "who is this guy?",
      run: () => {
        print(`<span class="t-ok">${PROFILE.name}</span>, ${PROFILE.role}`);
        print(`<span class="t-dim">📍 ${PROFILE.location}</span>`);
        print("I build software and AI tools, and run them on Azure.");
      },
    },
    skills: {
      desc: "show my strongest areas",
      run: () => {
        const bar = (n) => "█".repeat(Math.round(n / 5)) + "░".repeat(20 - Math.round(n / 5));
        [
          ["software", 85],
          ["ai", 80],
          ["infra", 75],
          ["azure", 70],
          ["mobile", 65],
        ].forEach(([k, v]) => print(`<span class="t-key">${k.padEnd(9)}</span> <span class="t-ok">${bar(v)}</span> ${v}%`));
      },
    },
    stack: {
      desc: "tools I build with",
      run: () => {
        print(`<span class="t-key">ai      </span>  Claude · Codex`);
        print(`<span class="t-key">cloud   </span>  Microsoft Azure`);
        print(`<span class="t-key">apps    </span>  web · desktop · mobile`);
        print(`<span class="t-key">it      </span>  hardware · networking · mobile`);
      },
    },
    work: {
      desc: "what I do (jumps to section)",
      run: () => {
        print("→ software · ai · cloud · it");
        go("services");
      },
    },
    education: {
      desc: "where I studied",
      run: () => print("BS Information Technology · STI College Global City, Taguig"),
    },
    contact: {
      desc: "how to reach me",
      run: () => {
        print(`email   <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>`);
        print(`github  <a href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">${PROFILE.github.replace("https://", "")}</a>`);
        print('<span class="t-dim">tip: try "email" to copy my address</span>');
      },
    },
    email: { desc: "copy my email address", run: () => (copyEmail(), print('<span class="t-ok">✓ copied to clipboard</span>')) },
    hire: {
      desc: "start a conversation",
      run: () => {
        print('<span class="t-ok">Great choice.</span> Opening the contact form…');
        go("contact");
        setTimeout(() => document.getElementById("f-name")?.focus({ preventScroll: true }), 700);
      },
    },
    theme: { desc: "toggle light/dark mode", run: () => (toggleTheme(), print("theme switched ✨")) },
    clear: { desc: "clear the screen", run: () => (screen.innerHTML = "") },
    sudo: { hidden: true, run: () => print('<span class="t-err">Nice try. This incident will be reported. 😄</span>') },
    ls: { hidden: true, run: () => print("about.txt  skills.txt  contact.txt  secrets/") },
    "cat": { hidden: true, run: (a) => print(a ? `<span class="t-dim">${esc(a)}: try "help" instead 😉</span>` : "usage: cat &lt;file&gt;") },
    date: { hidden: true, run: () => print(new Date().toString()) },
    ping: { hidden: true, run: () => print('<span class="t-ok">pong</span> · 1ms · all systems operational') },
  };

  function run(raw) {
    const line = raw.trim();
    print(`<span class="t-prompt">jester@cebu:~$</span> <span class="t-cmd">${esc(line)}</span>`);
    if (!line) return;
    history.push(line);
    hIdx = history.length;
    const [cmd, ...args] = line.split(/\s+/);
    const c = COMMANDS[cmd.toLowerCase()];
    if (c) c.run(args.join(" "));
    else print(`<span class="t-err">command not found: ${esc(cmd)}</span>. Type <span class="t-key">help</span>.`);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) {
      hIdx = Math.max(0, hIdx - 1);
      input.value = history[hIdx];
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      hIdx = Math.min(history.length, hIdx + 1);
      input.value = history[hIdx] ?? "";
      e.preventDefault();
    } else if (e.key === "Tab") {
      const match = Object.keys(COMMANDS).find((k) => !COMMANDS[k].hidden && k.startsWith(input.value) && input.value);
      if (match) {
        input.value = match;
        e.preventDefault();
      }
    }
  });

  root.querySelectorAll("[data-cmd]").forEach((b) => b.addEventListener("click", () => run(b.dataset.cmd)));
  screen.addEventListener("click", () => input.focus({ preventScroll: true }));

  // "/" focuses the terminal from anywhere
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      root.scrollIntoView({ behavior: "smooth", block: "center" });
      input.focus({ preventScroll: true });
    }
  });

  // Boot sequence
  const boot = [
    ['<span class="t-dim">booting jester-os v2.0…</span>', 0],
    ['<span class="t-ok">✓</span> claude + codex connected', 350],
    ['<span class="t-ok">✓</span> azure subscription active', 650],
    ['<span class="t-ok">✓</span> coffee level: sufficient', 950],
    ["", 1150],
    ['Welcome! Type <span class="t-key">help</span> or tap a command below.', 1250],
  ];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  boot.forEach(([l, t]) => setTimeout(() => print(l), reduce ? 0 : t + 600));
}

window.initTerminal = initTerminal;
})();

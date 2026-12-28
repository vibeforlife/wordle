import {
  dictionary,
  restore,
  start,
  submit,
  score,
  colors,
  levels,
  share,
} from "./game.mjs";
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
const marks = ["unused", "absent", "misplaced", "correct"];
let s,
  db,
  ending = false;
function button(parent, label, action) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = action;
  parent.append(b);
  return b;
}
function save() {
  try {
    localStorage.setItem("wordle2", JSON.stringify(s));
    return true;
  } catch {
    $("storage").textContent = "Session only";
  }
}
function modal(title, html = "") {
  $("title").textContent = title;
  const body = $("content");
  body.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  $("close").focus();
  return body;
}
$("close").onclick = () => dialog.close();
function theme() {
  document.documentElement.dataset.theme = s.theme;
  document.body.classList.toggle("contrast", s.contrast);
}
$("settings").onclick = () => {
  const body = modal(
    "Settings",
    "<label>Theme<select><option>system</option><option>light</option><option>dark</option></select></label>",
  );
  const select = body.querySelector("select");
  select.value = s.theme;
  select.onchange = () => {
    s.theme = select.value;
    theme();
    save();
  };
  for (const [k, label] of Object.entries({
    contrast: "High contrast",
    sound: "Sounds",
    haptic: "Vibration (if available)",
  })) {
    const l = document.createElement("label");
    l.textContent = label;
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = s[k];
    check.onchange = () => {
      s[k] = check.checked;
      theme();
      save();
    };
    l.append(check);
    body.append(l);
  }
};
$("help").onclick = () =>
  modal(
    "How to play",
    `Guess the five-letter word in six tries. Type or tap letters, then press Enter. Use Backspace to erase.
<p><b class="correct">W</b> Right spot</p><p><b class="misplaced">O</b> Wrong spot</p><p><b class="absent">R</b> Not in the word or no copies left</p>
Exact matches count first. Choose a difficulty above the board. Higher levels add more possible answers. <p>Definitions adapted from Wordset by Wordset, Inc. (CC BY-SA 4.0) and WordNet 3.0. <a href="THIRD_PARTY.md" target="_blank">Licenses and credits</a></p>`,
  );
function statistics(body) {
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Statistics by difficulty");
  for (const l of ["Overall", ...levels]) select.add(new Option(l));
  const panel = document.createElement("div");
  body.append(select, panel);
  select.onchange = () => {
    const t = s.stats[select.selectedIndex];
    panel.innerHTML =
      '<div class="numbers">' +
      [
        t.played,
        t.won,
        Math.round((100 * t.won) / (t.played || 1)) + "%",
        t.streak,
        t.best,
      ]
        .map(
          (n, i) =>
            "<div><strong>" +
            n +
            "</strong>" +
            ["Played", "Won", "Win rate", "Streak", "Best"][i] +
            "</div>",
        )
        .join("") +
      "</div><h3>Guess distribution</h3>" +
      t.bins
        .map(
          (n, i) =>
            `<div class="bar">${i + 1}<span style="width:${8 + (81 * n) / Math.max(1, ...t.bins)}%">${n}</span></div>`,
        )
        .join("");
  };
  select.onchange();
}
$("stats").onclick = () => statistics(modal("Statistics"));
function results() {
  const g = s.game;
  const body = modal(
    g.end === "won" ? "Nicely done!" : "Good try. Keep going!",
    `<strong class="answer">${g.answer}</strong><p id="definition"></p>`,
  );
  $("definition").textContent = db.definitions[g.answer];
  const text = share(g);
  const preview = document.createElement("section");
  preview.id = "sharePreview";
  const grid = document.createElement("div");
  grid.id = "shareGrid";
  grid.role = "img";
  grid.setAttribute("aria-label", g.rows.map((word, i) =>
    "Guess " + (i + 1) + ": " + score(g.answer, word).map(m => marks[m]).join(", ")
  ).join(". "));
  for (const word of g.rows) {
    for (const mark of score(g.answer, word)) {
      const tile = document.createElement("span");
      tile.className = marks[mark];
      grid.append(tile);
    }
  }
  const actions = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = text.split("\n")[0];
  const status = document.createElement("div");
  status.role = "status";
  status.textContent = "No letters or answer shared";
  actions.append(heading, status);
  async function copyGrid() {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Grid copied!";
    } catch {
      status.textContent = "Select and copy the grid below";
      const field = document.createElement("textarea");
      field.readOnly = true;
      field.setAttribute("aria-label", "Result to copy");
      field.rows = g.rows.length + 1;
      field.value = text;
      preview.querySelector("textarea")?.remove();
      preview.append(field);
      field.select();
    }
  }
  if (navigator.share) {
    button(actions, "Share", async () => {
      try {
        await navigator.share({ text });
      } catch (e) {
        if (e.name !== "AbortError") status.textContent = "Sharing unavailable. Try Copy grid.";
      }
    });
  }
  button(actions, "Copy grid", copyGrid);
  preview.append(grid, actions);
  body.append(preview);
  statistics(body);
  button(body, "New game", () => reset(g.level)).className = "primary";
}
function reset(level) {
  dialog.close();
  start(s, db, level);
  save();
  render();
}
function request(level) {
  const g = s.game;
  if (!g.end && (g.rows.length || g.input)) {
    const body = modal(
      "Leave this game?",
      "<p>Your current guesses will be lost.</p>",
    );
    button(body, "Keep playing", () => dialog.close());
    button(body, "Start " + levels[level], () => reset(level)).className =
      "primary";
  } else reset(level);
}
$("level").onclick = () => {
  const body = modal(
    "Difficulty",
    "<p>Choose a level to start a new game.</p>",
  );
  levels.forEach((l, i) => button(body, l, () => request(i)));
};
$("new").onclick = () => request(s.game.level);
function render() {
  const g = s.game;
  $("level").textContent = levels[g.level] + "  ▾";
  $("board").replaceChildren();
  for (let r = 0; r < 6; r++) {
    const word = g.rows[r] ?? (r === g.rows.length ? g.input : "");
    const scores = g.rows[r] ? score(g.answer, word) : [];
    const row = document.createElement("div");
    row.role = "img";
    row.setAttribute(
      "aria-label",
      "Row " +
        (r + 1) +
        " " +
        ([...word]
          .map((c, i) => c + " " + (marks[scores[i]] || ""))
          .join(", ") || "empty"),
    );
    for (let i = 0; i < 5; i++) {
      const tile = document.createElement("div");
      tile.className = marks[scores[i]] || (word[i] ? "filled" : "");
      tile.textContent = word[i] || "";
      row.append(tile);
    }
    $("board").append(row);
  }
  const keys = colors(g);
  for (const b of $("keys").querySelectorAll("button")) {
    const key = b.dataset.key;
    b.className = marks[keys[key]] || "";
    b.setAttribute("aria-label", key + (keys[key] ? " " + b.className : ""));
    b.disabled = !!g.end;
  }
  $("notice").textContent = "";
  if (g.end) button($("notice"), "View results", results);
  else $("notice").textContent = "Attempt " + (g.rows.length + 1) + " of 6";
}
let audio;
function feedback(win) {
  try {
    if (s.haptic) navigator.vibrate?.(win ? 100 : 15);
    if (s.sound) {
      audio ??= new AudioContext();
      const o = audio.createOscillator(),
        gain = audio.createGain();
      o.frequency.value = win ? 880 : 440;
      gain.gain.value = 0.08;
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.2);
      o.connect(gain).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + 0.21);
    }
  } catch {}
}
function input(k) {
  const g = s.game;
  if (g.end || dialog.open) return;
  if (k === "Backspace") g.input = g.input.slice(0, -1);
  else if (k === "Enter") {
    const error = submit(s, db);
    if (error) {
      $("notice").textContent = error;
      return;
    }
    feedback(g.end === "won");
  } else if (/^[a-z]$/i.test(k) && g.input.length < 5)
    g.input += k.toUpperCase();
  else return;
  save();
  render();
  if (k !== "Enter") return;
  const row = $("board").children[g.rows.length - 1];
  $("announcement").textContent = row.getAttribute("aria-label");
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (motion) row.className = "reveal";
  if (!g.end) return;
  ending = true;
  document.querySelector("header").inert = true;
  $("play").inert = true;
  if (motion && g.end === "won") {
    for (let i = 0; i < 54; i++) {
      const piece = document.createElement("i");
      piece.style.cssText =
        "left:" +
        Math.random() * 100 +
        "%;animation-delay:" +
        Math.random() * 0.3 +
        "s";
      document.body.append(piece);
      setTimeout(() => piece.remove(), 1500);
    }
  }
  setTimeout(
    () => {
      ending = false;
      document.querySelector("header").inert = false;
      $("play").inert = false;
      results();
    },
    motion ? (g.end === "won" ? 1250 : 400) : 0,
  );
}
async function load(url) {
  const res = await fetch(url);
  if (!res.ok) throw Error();
  return res.text();
}
async function boot() {
  try {
    const [words, data] = await Promise.all([
      load("words.txt"),
      load("data.json"),
    ]);
    db = dictionary(words, JSON.parse(data));
  } catch {
    document
      .querySelectorAll("header button,nav button")
      .forEach((b) => (b.disabled = true));
    $("notice").textContent = "Could not load words. ";
    button($("notice"), "Retry", () => location.reload());
    return;
  }
  s = restore((k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  }, db);
  if (!s.game) start(s, db);
  save();
  theme();

  for (const letters of ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"]) {
    const line = document.createElement("div");
    $("keys").append(line);
    for (const c of letters) {
      const key = c === "+" ? "Enter" : c === "-" ? "Backspace" : c;
      const b = button(line, c === "-" ? "⌫" : key, () => input(key));
      b.dataset.key = key;
      b.onpointerdown = (e) => e.preventDefault();
    }
  }
  render();
  document.addEventListener("keydown", (e) => {
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.isComposing)
      return;
    if (e.key === "Enter" && e.target.closest("button")) return;
    if (["Enter", "Backspace"].includes(e.key) || /^[a-z]$/i.test(e.key)) {
      e.preventDefault();
      if (e.target.closest("button")) e.target.blur();
      if (!e.repeat || e.key === "Backspace") input(e.key);
    }
  });
  if (s.game.end) results();
}
document.querySelector("main").inert = true;
const loaded = boot().then(
  () => (document.querySelector("main").inert = false),
);
async function offline() {
  const reg = await navigator.serviceWorker.register("./sw.js");
  const b = $("offline");
  function check() {
    if (reg.waiting && navigator.serviceWorker.controller) {
      b.textContent = "Update available";
      b.disabled = false;
      b.onclick = () => {
        if (!ending && confirm("Save and reload to update?")) {
          if (!save()) {
            alert("Save unavailable. Finish your game before reloading.");
            return;
          }
          reg.waiting?.postMessage("update");
        }
      };
    } else navigator.serviceWorker.controller?.postMessage("check");
  }
  navigator.serviceWorker.onmessage = (e) => {
    if (e.data === "ready" && !reg.waiting) {
      b.disabled = true;
      b.textContent = "Offline ready";
    }
  };
  navigator.serviceWorker.oncontrollerchange = () => {
    if (updating) location.reload();
    else check();
  };
  let updating = false;
  reg.onupdatefound = () => {
    const worker = reg.installing;
    worker.onstatechange = () => {
      if (worker.state === "installed") setTimeout(check, 100);
    };
  };
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data === "updating") updating = true;
  });
  await navigator.serviceWorker.ready;
  check();
}
if ("serviceWorker" in navigator)
  loaded.then(() => db && offline()).catch(() => {});

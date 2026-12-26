export const levels = ["Easy", "Standard", "Challenging"];
export function dictionary(text, data) {
  const guesses = new Set(text.trim().toUpperCase().split(/\s+/));
  const all = data.tiers.flat();
  if (
    guesses.size !== 14855 ||
    [...guesses].some((w) => !/^[A-Z]{5}$/.test(w)) ||
    new Set(all).size !== all.length ||
    all.some((w) => !guesses.has(w))
  )
    throw Error("Invalid dictionary");
  const pools = levels.map((_, i) => data.tiers.slice(0, i + 1).flat());
  if (
    pools.some((p, i) => p.length !== [836, 1593, 2077][i]) ||
    all.some((w) => !data.definitions[w]?.trim())
  )
    throw Error("Incomplete release data");
  return { guesses, pools, definitions: data.definitions };
}
export function score(answer, guess) {
  const left = answer.split("");
  const marks = [...guess].map((c, i) => {
    if (c !== left[i]) return 1;
    left[i] = null;
    return 3;
  });
  return marks.map((m, i) => {
    if (m === 3) return m;
    const j = left.indexOf(guess[i]);
    if (j < 0) return 1;
    left[j] = null;
    return 2;
  });
}
export function colors(game) {
  const keys = {};
  for (const word of game.rows)
    score(game.answer, word).forEach(
      (m, i) => (keys[word[i]] = Math.max(m, keys[word[i]] || 0)),
    );
  return keys;
}
export function share(game) {
  return [
    "Wordle · " +
      levels[game.level] +
      " " +
      (game.end === "won" ? game.rows.length : "X") +
      "/6",
    ...game.rows.map((w) =>
      score(game.answer, w)
        .map((m) => ["", "⬛", "🟨", "🟩"][m])
        .join(""),
    ),
  ].join("\n");
}
function stats(played = 0, won = 0) {
  return { played, won, streak: 0, best: 0, bins: Array(6).fill(0) };
}
export function restore(read, db) {
  const count = (k) => {
    const v = Number(read("wordleGames" + k));
    return Number.isSafeInteger(v) && v >= 0 ? v : 0;
  };
  const played = count("Played");
  const fresh = {
    theme: "system",
    contrast: false,
    sound: false,
    haptic: false,
    history: [[], [], []],
    stats: [
      stats(played, Math.min(played, count("Won"))),
      stats(),
      stats(),
      stats(),
    ],
  };
  try {
    const s = JSON.parse(read("wordle2"));
    if (!s) return fresh;
    if (
      s.stats.length !== 4 ||
      !s.stats.every(
        (t) =>
          Array.isArray(t.bins) &&
          t.bins.length === 6 &&
          [t.played, t.won, t.streak, t.best, ...t.bins].every(
            (n) => Number.isSafeInteger(n) && n >= 0,
          ) &&
          t.won <= t.played,
      ) ||
      !db.pools.every((p, i) => s.history[i].every((w) => p.includes(w))) ||
      !["light", "dark", "system"].includes(s.theme)
    )
      return fresh;
    const g = s.game;
    if (
      !Number.isInteger(g.level) ||
      !db.pools[g.level]?.includes(g.answer) ||
      typeof g.input !== "string" ||
      !/^[A-Z]{0,5}$/.test(g.input) ||
      !Array.isArray(g.rows) ||
      g.rows.length > 6 ||
      !g.rows.every((w) => db.guesses.has(w)) ||
      g.end !==
        (g.rows.includes(g.answer) ? "won" : g.rows.length === 6 ? "lost" : "")
    )
      s.game = null;
    return s;
  } catch {
    return fresh;
  }
}
export function start(s, db, level = 1) {
  const pool = db.pools[level];
  const used = new Set(s.history[level]);
  let options = pool.filter((w) => !used.has(w));
  if (!options.length) {
    s.history[level] = [];
    options = pool.filter((w) => pool.length === 1 || w !== s.game?.answer);
  }
  const answer = options[Math.floor(Math.random() * options.length)];
  s.history[level].push(answer);
  s.game = { level, answer, input: "", rows: [], end: "" };
}
export function submit(s, db) {
  const g = s.game;
  if (g.end) return;
  if (g.input.length !== 5) return "Enter five letters";
  if (!db.guesses.has(g.input)) return "Word not in list";
  g.rows.push(g.input);
  const won = g.input === g.answer;
  g.input = "";
  if (!won && g.rows.length < 6) return;
  g.end = won ? "won" : "lost";
  for (const t of [s.stats[0], s.stats[g.level + 1]]) {
    t.played++;
    if (!won) {
      t.streak = 0;
      continue;
    }
    t.won++;
    t.best = Math.max(t.best, ++t.streak);
    t.bins[g.rows.length - 1]++;
  }
}

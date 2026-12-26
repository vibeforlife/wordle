import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { execFileSync } from "node:child_process";
import {
  score,
  colors,
  share,
  submit,
  start,
  dictionary,
  restore,
} from "../game.mjs";
const words = read("words.txt", "utf8");
const data = JSON.parse(read("data.json"));
const db = dictionary(words, data);
const fresh = () => restore(() => null, db);
test("archive", () => {
  for (const f of ["index.html", "words.txt"])
    assert.deepEqual(
      read("old/" + f),
      execFileSync("git", [
        "show",
        "ad4c10b408d2ff87044774a1ffe74601bbfd716b:" + f,
      ]),
    );
  assert.equal(words, read("old/words.txt", "utf8"));
});
test("dictionary and cumulative tiers", () => {
  assert.equal(words.trim().split(/\s+/).length, 14855);
  assert.equal(db.guesses.size, 14855);
  db.pools.forEach((p, i) => {
    assert.equal(p.length, [836, 1593, 2077][i]);
    assert.ok((db.pools[i - 1] || []).every((w) => p.includes(w)));
  });
});
test("release definitions", () => {
  for (const w of db.pools[2]) assert.ok(db.definitions[w].trim());
});
test("duplicates and keyboard precedence", () => {
  assert.deepEqual(score("APPLE", "ALLEY"), [3, 2, 1, 2, 1]);
  assert.deepEqual(score("APPLE", "PUPPY"), [2, 1, 3, 1, 1]);
  assert.equal(colors({ answer: "APPLE", rows: ["APPLE", "PLANT"] }).P, 3);
});
test("history across reloads", () => {
  let s = fresh();
  for (const [i, p] of db.pools.entries()) {
    const seen = new Set();
    for (const [j] of p.entries()) {
      start(s, db, i);
      seen.add(s.game.answer);
      if (j === 5)
        s = restore((k) => (k.endsWith("2") ? JSON.stringify(s) : null), db);
    }
    assert.equal(seen.size, p.length);
    start(s, db, i);
    assert.equal(s.history[i].length, 1);
  }
});
test("migration, invalid, win, idempotent results, sharing", () => {
  const s = restore(
    (k) => ({ wordleGamesPlayed: 8, wordleGamesWon: 5 })[k],
    db,
  );
  assert.equal(s.stats[0].streak, 0);
  start(s, db);
  assert.equal(s.game.level, 1);
  s.game.input = "XXXXX";
  assert.ok(submit(s, db));
  assert.equal(s.game.rows.length, 0);
  s.game.input = s.game.answer;
  submit(s, db);
  submit(s, db);
  assert.equal(s.stats[0].played, 9);
  assert.equal(s.stats[0].won, 6);
  assert.equal(s.stats[2].bins[0], 1);
  assert.equal(share(s.game), "Wordle · Standard 1/6\n🟩🟩🟩🟩🟩");
});
test("loss and corrupt storage", () => {
  const s = restore(() => "{", db);
  start(s, db, 0);
  for (let i = 0; i < 6; i++) {
    s.game.input = "HELLO" === s.game.answer ? "RIVER" : "HELLO";
    submit(s, db);
  }
  assert.equal(s.game.end, "lost");
  assert.equal(s.stats[1].played, 1);
  assert.match(share(s.game), /X\/6/);
});

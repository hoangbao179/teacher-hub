import test from "node:test";
import assert from "node:assert/strict";
import { URL } from "node:url";
import { sounds, byPhone } from "../src/features/ipa/content/catalog.ts";
import { display, prompts } from "../src/features/ipa/content/targets.ts";
import { evaluate } from "../src/features/ipa/ai/feedback.ts";
import {
  mastery,
  parseProgress,
  weak,
} from "../src/features/ipa/storage/progress.ts";
import {
  learningRouteMetadata,
  stableLearningPathnames,
} from "../src/features/learning/seo/learningMetadata.ts";

test("each en-US lesson has three aligned prompts and one nucleus per syllable", () => {
  assert.equal(sounds.length, 41);
  assert.equal(new Set(sounds.map((s) => s.ipa)).size, 41);
  assert.equal(prompts.size, 41);
  for (const s of sounds) {
    assert.ok(
      learningRouteMetadata("/hoc/ipa/sound/" + s.word).title.includes(
        "/" + s.ipa + "/",
      ),
    );
    const targets = prompts.get(s.word);
    assert.deepEqual(
      targets.map((t) => t.words.length),
      [1, 2, s.sentence.split(" ").length],
    );
    for (const t of targets) {
      assert.ok(
        t.words
          .find((w) => w.text.toLowerCase() === s.word)
          .syllables.flatMap((sy) => sy.phones)
          .some((p) => display(p.ipa, s.word) === s.ipa),
      );
      for (const word of t.words) {
        assert.equal(t.text.slice(...word.char_span), word.text);
        for (const sy of word.syllables) {
          assert.equal(sy.phones.filter((p) => p.nucleus).length, 1);
          assert.ok(sy.phones.every((p) => byPhone(display(p.ipa))));
        }
      }
    }
  }
});
test("low scores give articulatory guidance, never infer a substitute or score missing speech", () => {
  const w = { text: "bird", prob: 0.5, phones: [{ ipa: "ɜ˞", prob: 0.4 }] };
  assert.deepEqual(evaluate({ prob: 0.51, words: [w] }, "ɝ"), {
    total: 51,
    focus: 40,
    advice: byPhone("ɝ").tip,
  });
  assert.equal(
    evaluate({ prob: 0, words: [{ ...w, omitted: true }] }, "ɝ"),
    undefined,
  );
});
test("v1 history retains only valid AI scores for mastery and review", () => {
  const at = Date.now();
  const valid = { word: "cat", mode: "Nói · Từ", score: 38, total: 85, at };
  const { history: h } = parseProgress(
    JSON.stringify({
      history: [
        { ...valid, mode: "Nghe", score: 100 },
        { ...valid, mode: "Ghép từ", total: undefined },
        { ...valid, mode: "Phiên âm" },
        { ...valid, total: undefined },
        { ...valid, score: -1 },
        { ...valid, total: 101 },
        null,
        valid,
        { ...valid, word: "ship", score: 95, mode: "Nói · Câu" },
        { ...valid, word: "bird", mode: "Nói · Cụm từ", score: 5 },
      ],
    }),
  );
  assert.equal(h.length, 3);
  assert.equal(mastery(h, sounds[0]), -1);
  assert.equal(
    mastery(
      h,
      sounds.find((s) => s.word === "cat"),
    ),
    38,
  );
  assert.deepEqual(
    weak(h).map((s) => s.word),
    ["bird", "cat"],
  );
  assert.deepEqual(parseProgress("not JSON").history, []);
});
test("sitemap excludes private practice and retains public IPA entries", () => {
  for (const path of ["/hoc", "/hoc/ipa/chart"])
    assert.ok(stableLearningPathnames.includes(path));
  assert.match(learningRouteMetadata("/hoc/ipa/practice").robots, /noindex/);
  assert.equal(learningRouteMetadata("/hoc/ipa/unknown").valid, false);
});
import { rounds } from "../src/features/ipa/content/games.ts";
import { recordings } from "../src/features/ipa/content/recordings.ts";
import { createProvider } from "../src/features/ipa/ai/provider.ts";
test("games only ask unique matches or recorded prompts", () => {
  for (const game of ["listen", "pairs", "match"])
    for (const q of rounds(game)) {
      assert.equal(q.options.filter((w) => w === q.answer).length, 1);
      if (q.hint)
        assert.deepEqual(
          sounds
            .filter(
              (s) =>
                q.options.includes(s.word) &&
                s.phones.split(" ").includes(q.hint),
            )
            .map((s) => s.word),
          [q.answer],
        );
      else assert.ok(recordings.has(q.answer));
    }
});
test("focus handles missing, repeated and invalid probabilities", () => {
  const check = (...ps) =>
    evaluate(
      {
        prob: 0.99,
        words: [
          {
            text: "cat",
            prob: 1,
            phones: ps.map((prob) => ({ ipa: "æ", prob })),
          },
        ],
      },
      "æ",
    );
  for (const p of [NaN, -1, 1.1, Infinity]) assert.equal(check(p), undefined);
  assert.equal(check().focus, undefined);
  assert.equal(check(0.2, 0.4).focus, 30);
  assert.equal(check(0.1).advice, byPhone("æ").tip);
});
test("worker starts on demand, reuses, cancels and terminates", async () => {
  let count = 0,
    w;
  globalThis.window = globalThis;
  globalThis.Worker = class {
    constructor() {
      count++;
      w = this;
    }
    postMessage() {}
    terminate() {
      count--;
    }
  };
  try {
    const p = createProvider();
    assert.equal(count, 0);
    const run = () => p.score(new Float32Array(), {}, () => {});
    const first = run();
    w.onmessage({ data: { result: {} } });
    await first;
    const next = run();
    assert.equal(count, 1);
    p.interrupt();
    await assert.rejects(next);
    assert.equal(count, 0);
  } finally {
    delete globalThis.Worker;
    delete globalThis.window;
  }
});

import { hasSignal } from "../src/features/ipa/audio/recorder.ts";
test("short takes, silence, low levels and isolated peaks are rejected", () => {
  const samples = new Float32Array(8000);
  assert.equal(hasSignal(samples), false);
  samples.fill(0.001);
  samples[100] = 0.5;
  assert.equal(hasSignal(samples), false);
  samples.fill(0.05);
  assert.equal(hasSignal(samples.subarray(0, 1000)), false);
  assert.equal(hasSignal(samples), true);
});
test("journey keeps v1 history independent of games", () => {
  const a = { word: "cat", at: 1, mode: "Nói · Từ", score: 30, total: 90 };
  const data = parseProgress(
    JSON.stringify({
      history: [a],
      last: "ship",
      steps: { done: ["ship", "ship", "bad-id"] },
      games: { pairs: 5, match: 9 },
    }),
  );
  assert.deepEqual(data.history, [a]);
  assert.deepEqual(data.steps.done, ["ship"]);
  assert.equal(data.last, "ship");
  assert.deepEqual(data.games, { pairs: 5 });
});

import { lessons } from "../src/features/ipa/content/videos.ts";
import { existsSync } from "node:fs";
test("every chart entry has local artwork and a distinct video lesson", () => {
  const ids = sounds.map((s) => lessons[s.ipa]);
  assert.equal(new Set(ids).size, 41);
  for (const s of sounds) {
    assert.match(lessons[s.ipa], /^[a-zA-Z0-9_-]{11}$/);
    assert.ok(
      existsSync(
        new URL("../public/ipa/art/" + s.word + ".svg", import.meta.url),
      ),
    );
  }
});

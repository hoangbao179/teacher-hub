import { useState } from "react";
import { useAudio } from "../audio/play";
import type { Sound } from "../content/catalog";
import { contrasts, examples } from "../content/examples";
import { Picture } from "./Picture";
import { Listen, Speed } from "./Visuals";

// Examples and contrasts must not replace the learner’s last lesson.
const noProgress = () => {};

export function Listening({ sound: s }: { sound: Sound }) {
  const { audio } = useAudio();
  const [mode, setMode] = useState(0);
  const [index, setIndex] = useState(0);
  const extra = examples[s.word];
  const words = [[s.word, s.transcription, s.meaning], ...extra.words];
  const pairs = [...(s.pair ? [[s.word, s.pair]] : []), ...(contrasts[s.word] ? [contrasts[s.word]] : [])];
  const counts = [words.length, 2, pairs.length];
  function show(tab: number, position: number) {
    audio.stop();
    setMode(tab);
    setIndex(position);
  }
  const visible = (tab: number, position: number) => mode === tab && index === position;
  return (
    <section className="listen-page">
      <div className="word-art">
        <div className="anchor-word"><Picture word={s.word} /><small lang="en">{s.word}</small></div>
        <h1>/{s.ipa}/</h1>
      </div>
      <div className="lesson-switch" role="group" aria-label="Nội dung nghe">
        {["Từ", "Câu", "Phân biệt"].map((label, i) => counts[i] > 0 && (
          <button key={label} aria-pressed={mode === i} onClick={() => show(i, 0)}>{label}</button>
        ))}
      </div>
      <div className="panes" aria-live="polite">
        {words.map(([word, ipa, meaning], i) => (
          <div className="sample" key={word} aria-hidden={!visible(0, i)}>
            <h2 lang="en">{word} <span>/{ipa}/</span></h2>
            <p>{meaning}</p>
            <Listen text={word} label="Nghe từ" heard={i === 0 ? undefined : noProgress} />
          </div>
        ))}
        {[s.sentence, extra.sentence].map((sentence, i) => (
          <div className="sample" key={sentence} aria-hidden={!visible(1, i)}>
            <strong lang="en">{sentence}</strong>
            {i === 1 && <p>{extra.translation}</p>}
            <Listen text={sentence} label="Nghe câu" />
          </div>
        ))}
        {pairs.map((pair, i) => (
          <div className="sample" key={pair.join()} aria-hidden={!visible(2, i)}>
            <strong>Hai từ khác nhau ở đâu?</strong>
            <div className="row">
              {pair.map((word) => <Listen key={word} text={word} label={word} heard={noProgress} />)}
            </div>
          </div>
        ))}
      </div>
      <div className="example-nav" style={{ visibility: counts[mode] > 1 ? "visible" : "hidden" }}>
        <button aria-label="Ví dụ trước" disabled={!index} onClick={() => show(mode, index - 1)}>←</button>
        <span>{index + 1} / {counts[mode]}</span>
        <button aria-label="Ví dụ sau" disabled={index + 1 >= counts[mode]} onClick={() => show(mode, index + 1)}>→</button>
      </div>
      <Speed />
    </section>
  );
}

import { useState } from "react";
import { useAudio } from "../audio/play";
import type { Sound } from "../content/catalog";
import { contrasts, examples } from "../content/examples";
import { Picture } from "./Picture";
import { useJourney } from "../hooks/journey";
import { Listen } from "./Visuals";

// Examples and contrasts must not replace the learner’s last lesson.
const noProgress = () => {};

export function Listening({ sound: s }: { sound: Sound }) {
  const { audio, playlist, rate, locked } = useAudio();
  const { mark } = useJourney();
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
        <div className="anchor-word">
          {mode === 0 && index > 0
            ? <strong className="phonetic-card" lang="en">{words[index][0]}</strong>
            : <Picture word={s.word} />}
          <small>{mode === 0 && index > 0 ? "Từ mẫu" : "Âm trong " + s.word}</small>
        </div>
        <h1>/{s.ipa}/</h1>
      </div>
      <div className="lesson-switch" role="group" aria-label="Nội dung nghe">
        {["Từ", "Câu", "Phân biệt"].map((label, i) => counts[i] > 0 && (
          <button key={label} aria-pressed={mode === i} onClick={() => show(i, 0)}>{label}</button>
        ))}
      </div>
      <div className="panes" aria-live="polite">
        {words.map(([word, ipa, meaning], i) => (
          <div className="sample" key={word} inert={!visible(0, i)} aria-hidden={!visible(0, i)}>
            <h2 lang="en">{word} <span>/{ipa}/</span></h2>
            <p>{meaning}</p>
            <Listen text={word} label="Nghe từ" heard={i === 0 ? undefined : noProgress} />
          </div>
        ))}
        {[s.sentence, extra.sentence].map((sentence, i) => (
          <div className="sample" key={sentence} inert={!visible(1, i)} aria-hidden={!visible(1, i)}>
            <strong lang="en">{sentence}</strong>
            {i === 1 && <p>{extra.translation}</p>}
            <Listen text={sentence} label="Nghe câu" />
          </div>
        ))}
        {pairs.map((pair, i) => (
          <div className="sample" key={pair.join()} inert={!visible(2, i)} aria-hidden={!visible(2, i)}>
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
      <div className="listen-tools">
        <button className="primary" style={{ minWidth: 154 }} disabled={locked} onClick={() => {
          setMode(0);
          audio.sequence("examples", words.map(([text], i) => ({
            key: "example-" + i, text,
            heard: i === 0 ? () => mark("heard", s.word) : undefined,
          })), setIndex);
        }}>{playlist ? "Dừng" : "Nghe các ví dụ"}</button>
        <select className="pace" value={rate} disabled={locked} aria-label="Tốc độ nghe"
          onChange={e => audio.speed(Number(e.target.value))}>
          <option value="0.75">0.75×</option>
          <option value="1">1×</option>
          <option value="1.25">1.25×</option>
        </select>
      </div>
    </section>
  );
}

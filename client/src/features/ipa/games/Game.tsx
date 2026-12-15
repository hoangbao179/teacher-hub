import { useState } from "react";
import { Link } from "react-router-dom";
import { Headphones } from "@mui/icons-material";
import { speak } from "../audio/play";
import { sounds, type Sound } from "../content/catalog";
import type { Activity } from "../types";

function shuffled<T>(items: T[]) {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
function rounds(mode: string, first: Sound, review: Sound[]) {
  const listening = mode === "listen";
  const pool = listening ? sounds.filter((s) => s.pair) : sounds;
  const preferred =
    mode === "review" ? review : pool.includes(first) ? [first] : [];
  return [...preferred, ...shuffled(pool.filter((s) => !preferred.includes(s)))]
    .slice(0, 5)
    .map((s, i) => {
      const other = shuffled(
        sounds.filter((t) => t !== s && !t.phones.split(" ").includes(s.ipa)),
      )[0];
      const kind = listening ? 0 : mode === "review" ? 1 + (i % 2) : i % 3;
      const options = shuffled(
        kind === 0
          ? [s.word, s.pair || other.word]
          : kind === 1
            ? [s.transcription, other.transcription].map((t) => "/" + t + "/")
            : [s.word, other.word],
      );
      const correct =
        kind === 0
          ? shuffled(options)[0]
          : kind === 1
            ? "/" + s.transcription + "/"
            : s.word;
      return { s, options, correct, kind };
    });
}
export function Game({
  mode,
  sound,
  review,
  record,
}: Activity & { mode: string; review: Sound[] }) {
  const [set, newSet] = useState(() => rounds(mode, sound, review));
  const [answers, update] = useState<string[]>([]);
  const [i, next] = useState(0);
  const round = set[i];
  const [heard, hear] = useState(false);
  const [failed, fail] = useState(false);
  const title =
    mode === "listen"
      ? "Đôi tai tinh anh"
      : mode === "review"
        ? "Ôn theo tiến độ"
        : "Thử thách 5 câu";
  if (!round)
    return (
      <section className="studio panel">
        <h1>Hoàn thành!</h1>
        <h2>
          {answers.filter((a, j) => a === set[j].correct).length} / 5 câu đúng
        </h2>
        <div className="row">
          <button
            onClick={() => {
              newSet(rounds(mode, sound, review));
              update([]);
              next(0);
            }}
          >
            Chơi tiếp
          </button>
          <Link
            className="primary"
            to={"/hoc/ipa/practice?word=" + set[0].s.word}
          >
            Thử thách nói
          </Link>
          <Link to="/hoc/ipa/progress">Tiến độ</Link>
        </div>
      </section>
    );
  const { kind, s, correct, options } = round;
  const answer = answers[i];
  return (
    <section className="studio panel">
      <small>
        {title} · {i + 1} / 5
      </small>
      <progress aria-label="Câu đã làm" value={answers.length} max={5} />
      {mode === "review" && (
        <p>
          {review.length
            ? "Ưu tiên các âm em cần luyện thêm."
            : "Chưa có âm yếu. Cùng thử một vòng khởi động!"}
        </p>
      )}
      <h1>
        {kind === 0
          ? "Em nghe thấy từ nào?"
          : kind === 1
            ? "Phiên âm nào đúng?"
            : "Từ nào chứa âm này?"}
      </h1>
      {kind === 0 ? (
        <button
          className="primary"
          onClick={() => {
            fail(false);
            hear(false);
            speak(
              correct,
              false,
              () => {
                fail(true);
                hear(false);
              },
              () => hear(true),
            );
          }}
        >
          <Headphones />
          Nghe từ
        </button>
      ) : (
        <h2>{kind === 1 ? s.word : "/" + s.ipa + "/"}</h2>
      )}
      {failed && (
        <p role="alert">
          Chưa phát được giọng en-US.{" "}
          <Link to="/hoc/ipa/review">Chơi bằng chữ</Link>
        </p>
      )}
      <div className="row">
        {options.map((option) => (
          <button
            key={option}
            className={answer ? (option === correct ? "good" : "again") : ""}
            disabled={!!answer || (!heard && !kind)}
            onClick={() => {
              update([...answers, option]);
              record({
                word: s.word,
                mode: kind === 0 ? "Nghe" : kind === 1 ? "Phiên âm" : "Ghép từ",
                score: option === correct ? 100 : 0,
                at: Date.now(),
              });
            }}
          >
            {option}
          </button>
        ))}
      </div>
      {answer && (
        <div role="status">
          <h2>{answer === correct ? "Chính xác!" : "Đáp án là " + correct}</h2>
          <p>
            {s.word} · /{s.transcription}/ · {s.meaning}
          </p>
          <p>{s.tip}</p>
          <button
            className="primary"
            onClick={() => {
              window.speechSynthesis?.cancel();
              hear(false);
              fail(false);
              next(i + 1);
            }}
          >
            {i === 4 ? "Xem kết quả" : "Câu tiếp"}
          </button>
        </div>
      )}
    </section>
  );
}

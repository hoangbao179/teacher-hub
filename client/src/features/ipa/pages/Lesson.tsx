import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Mic } from "@mui/icons-material";
import { byWord, sounds, groups } from "../content/catalog";
import { useJourney } from "../hooks/journey";
import { Picture } from "../components/Picture";
import { Listen, Speed, Mouth } from "../components/Visuals";
const root = "/hoc/ipa/";
export function Lesson() {
  const { slug } = useParams();
  const s = byWord(slug);
  const {
    mark,
    data: { steps },
  } = useJourney();
  useEffect(() => {
    if (s) mark("seen", s.word);
  }, [s, mark]);
  if (!s)
    return (
      <p>
        Không tìm thấy âm. <Link to={root + "chart"}>Chọn âm khác</Link>
      </p>
    );
  const i = sounds.indexOf(s),
    prev = sounds[i - 1],
    next = sounds[i + 1];
  const done = steps.done.includes(s.word);
  return (
    <>
      <small>
        {groups[s.index]} · Bài {i + 1}/41
      </small>
      <progress value={i + 1} max="41" aria-label="Vị trí bài học" />
      <div className="split">
        <section className="panel tone1 model">
          <div className="row">
            <h1>/{s.ipa}/</h1>
            <Picture word={s.word} />
          </div>
          <h2 lang="en">
            {s.word} /{s.transcription}/
          </h2>
          <p>{s.meaning}</p>
          <div className="row">
            <Listen text={s.word} label="Nghe từ" />
            <Speed />
          </div>
          <small>Nghe âm trong từ · chưa có mẫu âm rời</small>
          <details>
            <summary>Thử cả câu</summary>
            <p lang="en">{s.sentence}</p>
            <Listen text={s.sentence} />
          </details>
        </section>
        <section className="panel model">
          <h2>Thử trước gương</h2>
          <Mouth s={s} />
          <p>{s.tip}</p>
          <p>
            {s.voiced
              ? "Đặt tay lên cổ, thử cảm nhận độ rung."
              : "Đặt tay lên cổ, thử thổi hơi mà không rung."}
          </p>
          <details>
            <summary>Mẹo của cô Vy</summary>
            {s.mistake} {s.voiced ? "Âm hữu thanh." : "Âm vô thanh."}
          </details>
        </section>
      </div>
      {s.pair && (
        <div className="row">
          <strong>Nghe xem khác nhau ở đâu</strong>
          {[s.word, s.pair].map((w) => (
            <Listen key={w} label={w} text={w} />
          ))}
        </div>
      )}
      <div className="row">
        <Link className="primary" to={root + "practice?word=" + s.word}>
          <Mic /> Luyện nói
        </Link>
        {done ? (
          <strong role="status">★ Đã hoàn thành</strong>
        ) : (
          <button className="good" onClick={() => mark("done", s.word)}>
            Hoàn thành bài
          </button>
        )}
      </div>
      <div className="row spread">
        {prev && (
          <Link to={root + "sound/" + prev.word}>← Bài trước /{prev.ipa}/</Link>
        )}
        <Link to={root + (next ? "sound/" + next.word : "progress")}>
          {next ? "Bài sau /" + next.ipa + "/ →" : "Xem tiến độ"}
        </Link>
      </div>
    </>
  );
}

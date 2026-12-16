import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Mic } from "@mui/icons-material";
import { byWord, sounds, groups } from "../content/catalog";
import { useJourney } from "../hooks/journey";
import { Listening } from "../components/Listening";
import { Guide } from "../components/Guide";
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
      <div className="lesson-label">
        <span>{groups[s.index]}</span> Bài {i + 1} / 41
      </div>
      <div className="workbook" key={s.word}>
        <Listening sound={s} />
        <Guide sound={s} />
      </div>
      <div className="lesson-actions">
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

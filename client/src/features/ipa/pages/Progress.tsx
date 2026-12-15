import { Link } from "react-router-dom";
import type { Attempt } from "../types";
import { byWord } from "../content/catalog";
import { weak, mastery } from "../storage/progress";
import { Chart } from "../components/Chart";

export function Progress({
  history,
  reset,
}: {
  history: Attempt[];
  reset: () => void;
}) {
  const review = weak(history);
  return (
    <>
      <h1>Tiến độ và ôn tập</h1>
      <p>
        Điểm mỗi âm là trung bình tối đa 5 lượt chấm phát âm gần nhất trên thiết
        bị này.
      </p>
      {history.length ? (
        <>
          <section className="panel">
            <h2>Âm cần ôn · dưới 80 điểm</h2>
            {!review.length && <p>Các âm đã luyện đều đạt từ 80 điểm.</p>}
            {review.map((s) => (
              <div key={s.word} className="row spread">
                <strong>
                  /{s.ipa}/ · {s.word} · {mastery(history, s)}/100
                </strong>
                <div className="row">
                  <Link to={"/hoc/ipa/sound/" + s.word}>Xem bài</Link>
                  <Link
                    className="primary"
                    to={"/hoc/ipa/practice?word=" + s.word}
                  >
                    Luyện nói
                  </Link>
                </div>
              </div>
            ))}
          </section>
          <details>
            <summary>Lịch sử chấm phát âm ({history.length})</summary>
            <ol>
              {history.map((a, i) => (
                <li key={i}>
                  {new Date(a.at).toLocaleDateString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}{" "}
                  · {a.mode} · {a.word} /{byWord(a.word)?.ipa}/ {a.score} · Cả
                  bài {a.total}
                </li>
              ))}
            </ol>
          </details>
          <button
            onClick={() => {
              if (window.confirm("Xóa toàn bộ tiến độ phát âm trên máy này?"))
                reset();
            }}
          >
            Xóa tiến độ
          </button>
        </>
      ) : (
        <p>
          Em chưa có điểm phát âm.{" "}
          <Link to="/hoc/ipa/practice">Luyện nói AI</Link>
        </p>
      )}
      <Chart history={history} />
    </>
  );
}

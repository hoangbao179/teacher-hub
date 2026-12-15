import { Link } from "react-router-dom";
import type { Attempt } from "../types";
import { byWord } from "../content/catalog";
import { weak, streak } from "../storage/progress";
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
      <h1>Tiến độ của em</h1>
      {history.length ? (
        <>
          <div className="panel tone0">
            <b>
              {streak(history)} ngày liên tiếp · {history.length} lượt ·{" "}
              {history.filter((a) => a.score === 100).length} lần đạt 100
            </b>
            <div
              className="bars"
              role="img"
              aria-label="Điểm âm hoặc trò chơi của 20 lượt gần đây, từ cũ đến mới"
            >
              {history
                .slice(0, 20)
                .reverse()
                .map((a, i) => (
                  <i
                    key={i}
                    title={a.word + " " + a.score}
                    style={{ height: a.score + "%" }}
                  />
                ))}
            </div>
            <small>Điểm từng lượt gần đây · 0–100</small>
          </div>
          <h2>Âm cần luyện thêm</h2>
          <div className="row">
            {review.map((s) => (
              <Link key={s.word} to={"/hoc/ipa/sound/" + s.word}>
                /{s.ipa}/
              </Link>
            ))}
            {!review.length && "Em đang làm rất tốt!"}
            <Link className="primary" to="/hoc/ipa/review">
              Ôn ngay
            </Link>
          </div>
          <details>
            <summary>Lịch sử trên máy này ({history.length})</summary>
            <ol>
              {history.map((a, i) => (
                <li key={i}>
                  {new Date(a.at).toLocaleDateString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}{" "}
                  · {a.mode} · /{byWord(a.word)?.ipa}/ {a.word} · {a.score}{" "}
                  {a.total !== undefined && " (cả bài " + a.total + ")"}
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
          Em chưa hoàn thành lượt nào.{" "}
          <Link to="/hoc/ipa/games">Bắt đầu luyện</Link>
        </p>
      )}
      <p>
        Mức vững từ 80%, tính trung bình tối đa 5 lượt gần nhất mỗi âm, gồm trò
        chơi và điểm âm khi nói. Máy lưu tối đa 500 lượt.
      </p>
      <Chart history={history} />
    </>
  );
}

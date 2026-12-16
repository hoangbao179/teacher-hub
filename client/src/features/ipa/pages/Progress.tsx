import { Picture } from "../components/Picture";
import { useJourney } from "../hooks/journey";
import { games } from "../content/games";
import { Link } from "react-router-dom";
import type { Attempt } from "../types";
import { byWord, groups, sounds } from "../content/catalog";
import { weak, mastery } from "../storage/progress";
import { Chart } from "../components/Chart";

export function Progress({
  history,
  reset,
}: {
  history: Attempt[];
  reset: () => void;
}) {
  const { data } = useJourney();
  const { steps } = data;
  const review = weak(history);
  return (
    <>
      <h1>Tiến độ và ôn tập</h1>
      <section className="panel tone2">
        <h2>★ {steps.done.length}/41 bài hoàn thành</h2>
        <progress
          value={steps.done.length}
          max="41"
          aria-label="Bài hoàn thành"
        />
        <p>
          Đã xem {steps.seen.length} · Đã nghe {steps.heard.length} · Đã thu{" "}
          {new Set([...steps.spoken, ...history.map((a) => a.word)]).size}
        </p>
        <ol className="stages">
          {groups.map((group, index) => {
            const family = sounds.filter((sound) => sound.index === index);
            const done = family.filter((sound) => steps.done.includes(sound.word));
            const next = family.find((sound) => !steps.done.includes(sound.word)) ?? family[0];
            return (
              <li key={group}>
                <Link to={"/hoc/ipa/sound/" + next.word}>
                  <Picture word={next.word} />
                  <span>{group}</span>
                  <small>{done.length}/{family.length}</small>
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="milestones">
          {steps.done.map((word) => (
            <Link key={word} to={"/hoc/ipa/sound/" + word}>
              <Picture word={word} />
              Ôn {word}
            </Link>
          ))}
        </div>
        <h3>Trò chơi · đúng lần đầu ở lượt gần nhất</h3>
        {Object.entries(data.games).map(([g, n]) => (
          <p key={g}>
            {games[g as keyof typeof games]} · {n}/5
          </p>
        ))}
        <Link to="/hoc/ipa/games">Vào sân chơi</Link>
      </section>
      <p>
        Tiến độ lưu trên trình duyệt này. Các bạn dùng chung thiết bị và hồ sơ
        trình duyệt sẽ thấy cùng tiến độ.
      </p>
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
        </>
      ) : (
        <p>
          Em chưa có điểm phát âm.{" "}
          <Link to="/hoc/ipa/practice">Luyện nói AI</Link>
        </p>
      )}
      <button
        onClick={() => {
          if (window.confirm("Xóa toàn bộ tiến độ phát âm trên máy này?"))
            reset();
        }}
      >
        Xóa tiến độ
      </button>
      <Chart history={history} />
    </>
  );
}

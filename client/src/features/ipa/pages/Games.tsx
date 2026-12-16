import { useState } from "react";
import { games, rounds } from "../content/games";
import { Listen, Speed } from "../components/Visuals";
import { Picture } from "../components/Picture";
import { useAudio } from "../audio/play";
import { useJourney } from "../hooks/journey";
import type { Game } from "../storage/progress";
export function Games() {
  const [game, choose] = useState<Game>();
  return (
    <div className="studio">
      <h1>Sân chơi IPA</h1>
      {game ? (
        <Round game={game} leave={() => choose(undefined)} />
      ) : (
        <div className="tiles">
          {(Object.keys(games) as Game[]).map((g, i) => (
            <button
              key={g}
              className={"tile tone" + i}
              onClick={() => choose(g)}
            >
              <Picture word={["cat", "ship", "sheep"][i]} />
              <strong>{games[g]}</strong> · 5 câu
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Round({ game, leave }: { game: Game; leave: () => void }) {
  const { audio } = useAudio();
  const { finish } = useJourney();
  const [deck] = useState(() => rounds(game));
  const [index, next] = useState(0);
  const [heard, setHeard] = useState(false);
  const [score, setScore] = useState(0);
  const [wrong, retry] = useState(false);
  const [correct, accept] = useState(false);
  const q = deck[index];
  return (
    <section className="panel tone1">
      <h2>{games[game]}</h2>
      {q ? (
        <>
          <progress
            aria-label="Tiến độ lượt chơi"
            value={index + Number(correct)}
            max="5"
          />{" "}
          Câu {index + 1}/5
          {q.hint ? (
            <h2>Từ nào có âm /{q.hint}/?</h2>
          ) : (
            <div className="row">
              <Listen
                fixed
                text={q.answer}
                label={heard ? "Nghe lại" : "Nghe câu đố"}
                heard={() => setHeard(true)}
              />
              <Speed />
            </div>
          )}
          <div className="row">
            {q.options.map((word) => (
              <button
                key={word}
                className={
                  "option " + (correct && word === q.answer ? "good" : "")
                }
                disabled={correct || (!heard && !q.hint)}
                onClick={() => {
                  audio.stop();
                  if (word !== q.answer) return retry(true);
                  accept(true);
                  const n = score + Number(!wrong);
                  setScore(n);
                  if (index === 4) finish(game, n);
                }}
              >
                {game !== "pairs" && <Picture word={word} />}
                {word}
              </button>
            ))}
          </div>
          <p role="status">
            {correct
              ? "Đúng rồi! " + q.answer
              : wrong
                ? "Gần rồi, em thử lại nhé!"
                : !heard && !q.hint
                  ? "Nghe hết rồi chọn từ em nghe được."
                  : ""}
          </p>
          {correct && (
            <button
              className="primary"
              onClick={() => {
                audio.stop();
                next(index + 1);
                retry(false);
                accept(false);
                setHeard(false);
              }}
            >
              {index === 4 ? "Xem kết quả" : "Câu tiếp"}
            </button>
          )}
        </>
      ) : (
        <h2>Em đã hoàn thành! Đúng ngay lần đầu {score}/5 câu.</h2>
      )}
      <div className="row">
        <button
          onClick={() => {
            audio.stop();
            leave();
          }}
        >
          Chọn trò khác
        </button>
      </div>
    </section>
  );
}

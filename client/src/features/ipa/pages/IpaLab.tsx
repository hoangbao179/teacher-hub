import { useEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowForward,
  AutoStories,
  Headphones,
  Mic,
  SportsEsports,
  Insights,
  Replay,
} from "@mui/icons-material";
import { LearningShell } from "../../learning/components/LearningShell";

import { byWord, groups, sounds, type Sound } from "../content/catalog";
import { Listen, Mascot, Mouth } from "../components/Visuals";
import { speak } from "../audio/play";
import { Practice } from "./Practice";
import { Game } from "../games/Game";
import { Progress } from "./Progress";
import { load, save, mastery, weak } from "../storage/progress";
import type { Attempt } from "../types";
import { Chart } from "../components/Chart";
import "./lab.css";

const root = "/hoc/ipa";
const modes = [
  ["chart", "Bảng IPA", "Khám phá 41 âm", AutoStories],
  ["practice", "Luyện nói", "Thu âm và chấm thử", Mic],
  ["listen", "Luyện nghe", "Phân biệt hai từ", Headphones],
  ["games", "Trò chơi", "Thử sức 5 câu", SportsEsports],
  ["review", "Ôn tập", "Luyện lại âm chưa chắc", Replay],
  ["progress", "Tiến độ", "Xem kết quả của em", Insights],
] as const;

function Home({ current, history }: { current: Sound; history: Attempt[] }) {
  const learned = sounds.filter((s) => mastery(history, s) >= 80).length;
  return (
    <>
      <section className="banner">
        <div>
          <small>PRONUNCIATION LAB · ANH–MỸ</small>
          <h1>
            Luyện phát âm
            <br />
            cùng cô Vy
          </h1>
          <p>Nghe thật kỹ, thử nói và khám phá giọng của em.</p>
          <Link className="primary" to={root + "/sound/" + current.word}>
            Vào bài /{current.ipa}/ <ArrowForward />
          </Link>
        </div>
        <Mascot />
      </section>
      <div className="row spread">
        <h2>Hành trình của em</h2>
        <b>
          {learned} / {sounds.length} âm vững
        </b>
      </div>
      <progress
        aria-label="Số âm đã vững"
        value={learned}
        max={sounds.length}
      />
      <div className="tiles">
        {modes.map(([path, title, subtitle, Icon], i) => (
          <Link
            className={"tile tone" + (i % 4)}
            key={path}
            to={root + "/" + path}
          >
            <Icon />
            <span>
              <strong>{title}</strong>
              <span>{subtitle}</span>
            </span>
            <ArrowForward />
          </Link>
        ))}
      </div>
      <h2>Lộ trình từ dễ đến khó</h2>
      <div className="row">
        {groups.map((name, i) => (
          <Link
            key={name}
            to={root + "/sound/" + sounds.find((s) => s.index === i)?.word}
          >
            {i + 1}. {name}
          </Link>
        ))}
      </div>
    </>
  );
}
function Lesson({ remember }: { remember: (word: string) => void }) {
  const { slug } = useParams();
  const s = byWord(slug);
  useEffect(() => {
    if (s) remember(s.word);
  }, [s, remember]);
  if (!s)
    return (
      <p>
        Không tìm thấy âm. <Link to={root + "/chart"}>Chọn âm khác</Link>
      </p>
    );
  const next = sounds[sounds.indexOf(s) + 1];
  return (
    <>
      <small>
        {groups[s.index]} · Bài {sounds.indexOf(s) + 1}/{sounds.length}
      </small>
      <h1>
        Âm /{s.ipa}/ trong “{s.word}”
      </h1>
      <div className="split">
        <section className="panel tone0">
          <Mouth s={s} />
          <h2>Thử trước gương</h2>
          <p>
            {s.tip}{" "}
            {s.index < 3
              ? "Giữ hai hàm răng tách nhẹ, hơi đi ra liên tục."
              : ""}{" "}
            {s.voiced
              ? "Đặt tay lên cổ để cảm nhận độ rung."
              : "Cổ họng không rung."}
          </p>
          <p>
            <b>Mẹo nhỏ</b> · {s.mistake}
          </p>
        </section>
        <section className="panel">
          <small>TỪ MẪU</small>
          <h2 lang="en">
            {s.word} /{s.transcription}/
          </h2>
          <p>{s.meaning}</p>
          <Listen text={s.word} />
          <p lang="en">{s.sentence}</p>
          <Listen text={s.sentence} />
          {s.pair && (
            <>
              <h3>Nghe sự khác biệt</h3>
              <div className="row">
                {[s.word, s.pair].map((w) => (
                  <button key={w} onClick={() => speak(w)}>
                    <Headphones />
                    {w}
                  </button>
                ))}
                <Link to={root + "/listen?word=" + s.word}>Thử nghe</Link>
              </div>
            </>
          )}
        </section>
      </div>
      <div className="row spread">
        <Link className="primary" to={root + "/practice?word=" + s.word}>
          <Mic />
          Luyện nói
        </Link>
        <Link to={next ? root + "/sound/" + next.word : root + "/progress"}>
          {next ? "Bài sau /" + next.ipa + "/" : "Xem tiến độ"}
          <ArrowForward />
        </Link>
      </div>
    </>
  );
}

export default function IpaLab() {
  const { pathname } = useLocation();
  const [query] = useSearchParams();
  const [data, setData] = useState(load);
  const [unavailable, setUnavailable] = useState(false);
  function persist(next: typeof data) {
    setUnavailable(!save(next));
    setData(next);
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    window.speechSynthesis?.getVoices();
    return () => window.speechSynthesis?.cancel();
  }, [pathname]);
  const { history, last } = data;
  const current = byWord(query.get("word") ?? last) ?? sounds[0];
  const record = (attempt: Attempt) =>
    persist({
      last: attempt.word,
      history: [attempt, ...history].slice(0, 500),
    });
  const activity = { history, record, sound: current };
  const review = weak(history);
  return (
    <LearningShell>
      <main className="lab">
        <nav className="row">
          <Link to="/hoc">Góc học</Link>
          <Link to={root}>Phát âm</Link>
          <Link to={root + "/chart"}>Bảng IPA</Link>
          <Link to={root + "/progress"}>Tiến độ</Link>
        </nav>
        {unavailable && (
          <p role="alert">Không lưu được tiến độ trên thiết bị này.</p>
        )}
        <Routes>
          <Route index element={<Home current={current} history={history} />} />
          <Route
            path="chart"
            element={
              <>
                <h1>Bảng IPA</h1>
                <Chart history={history} />
              </>
            }
          />
          <Route
            path="sound/:slug"
            element={
              <Lesson
                remember={(word) => {
                  if (word !== last) persist({ ...data, last: word });
                }}
              />
            }
          />
          <Route
            path="practice"
            element={<Practice key={current.word} {...activity} />}
          />
          {["listen", "games", "review"].map((mode) => (
            <Route
              key={mode}
              path={mode}
              element={
                <Game
                  key={mode + query.toString()}
                  mode={mode}
                  {...activity}
                  review={review}
                />
              }
            />
          ))}
          <Route
            path="progress"
            element={
              <Progress
                history={history}
                reset={() => persist({ history: [], last: "" })}
              />
            }
          />
          <Route
            path="*"
            element={
              <p>
                Không tìm thấy bài học. <Link to={root}>Về trang phát âm</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </LearningShell>
  );
}

import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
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
  Insights,
} from "@mui/icons-material";
import { LearningShell } from "../../learning/components/LearningShell";

import { byWord, groups, sounds, type Sound } from "../content/catalog";
import { Listen, Mascot, Mouth } from "../components/Visuals";
import { speak } from "../audio/play";
import { Practice } from "./Practice";
import { Progress } from "./Progress";
import { load, save, mastery } from "../storage/progress";
import type { Attempt } from "../types";
import { Chart } from "../components/Chart";
import "./lab.css";

const root = "/hoc/ipa";

const modes = [
  ["chart", "Học bảng IPA", "41 âm Anh–Mỹ và khẩu hình", AutoStories],
  ["practice", "Luyện nói AI", "Thu âm và nghe lại từng âm", Mic],
  ["progress", "Tiến độ và ôn tập", "Xem điểm và luyện âm yếu", Insights],
] as const;

function Home({ current, history }: { current: Sound; history: Attempt[] }) {
  const practiced = sounds.filter((s) => mastery(history, s) >= 0).length;
  return (
    <>
      <section className="banner" data-testid="ipa-home">
        <div>
          <small>ANH–MỸ · 41 ÂM IPA</small>
          <h1>
            <span style={{ whiteSpace: "nowrap" }}>Luyện phát âm</span>{" "}
            <span style={{ whiteSpace: "nowrap" }}>cùng cô Vy</span>
          </h1>
          <p>
            {practiced
              ? "Đã luyện " + practiced + " / 41 âm trên thiết bị này."
              : "Nghe mẫu, nhìn khẩu hình và thử nói theo."}
          </p>
        </div>
        <Mascot />
      </section>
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
      {history.length > 0 && (
        <div className="row">
          <Link to={root + "/sound/" + current.word}>
            Học tiếp /{current.ipa}/ · {current.word}
            <ArrowForward />
          </Link>
        </div>
      )}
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
  if (!/^\/hoc(?:\/ipa(?:\/.*)?)?\/?$/.test(pathname))
    return <Navigate to="/hoc" replace />;
  const { history, last } = data;
  const current = byWord(query.get("word") ?? last) ?? sounds[0];
  const record = (attempt: Attempt) =>
    persist({
      last: attempt.word,
      history: [attempt, ...history].slice(0, 500),
    });
  const activity = { history, record, sound: current };
  return (
    <LearningShell>
      <main className="lab">
        {!["/hoc", "/hoc/ipa"].includes(pathname.replace(/\/$/, "")) && (
          <nav className="row">
            <Link to="/hoc">Luyện phát âm</Link>
            {pathname.includes("/sound/") && (
              <Link to={root + "/chart"}>Bảng IPA</Link>
            )}
          </nav>
        )}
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
          <Route
            path="review"
            element={<Navigate to={root + "/progress"} replace />}
          />
          <Route path="games" element={<Navigate to="/hoc" replace />} />
          <Route
            path="listen"
            element={<Navigate to={root + "/sound/" + current.word} replace />}
          />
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
                Không tìm thấy bài học. <Link to="/hoc">Về trang phát âm</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </LearningShell>
  );
}

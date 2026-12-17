import { useLayoutEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowForward,
  AutoStories,
  SportsEsports,
  Mic,
  Insights,
} from "@mui/icons-material";
import { LearningShell } from "../../learning/components/LearningShell";

import { byWord, groups, sounds, type Sound } from "../content/catalog";
import { AudioNotice, Mascot } from "../components/Visuals";
import { Games } from "./Games";
import { Lesson } from "./Lesson";
import { Journey, useJourney } from "../hooks/journey";
import { AudioScope, createAudio } from "../audio/play";
import { Practice } from "./Practice";
import { Progress } from "./Progress";
import { load, save, empty } from "../storage/progress";
import type { Attempt } from "../types";
import { Chart } from "../components/Chart";
import "./lab.css";

const root = "/hoc/ipa";

const modes = [
  ["chart", "Học bảng IPA", "41 âm Anh–Mỹ và khẩu hình", AutoStories],
  ["practice", "Luyện nói", "Thu âm, nghe lại và thử AI", Mic],
  ["games", "Sân chơi IPA", "Nghe, chọn hình và ghép từ", SportsEsports],
  ["progress", "Tiến độ và ôn tập", "Gom sao và ôn bài", Insights],
] as const;

function Home({ current }: { current: Sound }) {
  const {
    data: { steps, last },
  } = useJourney();
  const practiced = steps.done.length;
  const suggestion = sounds.find((s) => !steps.done.includes(s.word));
  return (
    <>
      <Link to="/hoc">← Góc tự học</Link>
      <div className="contents">
        <section className="banner" data-testid="ipa-home">
          <div>
            <small>ANH–MỸ · 41 ÂM IPA</small>
            <h1>
              <span>Luyện phát âm</span>{" "}
              <span>cùng cô Vy</span>
            </h1>
            <p>Cú Tím rủ em khám phá từng âm!</p>
            <Link className="primary begin" to={root + "/sound/" + current.word}>
              {last ? "Học tiếp" : "Bắt đầu học"} · /{current.ipa}/{" "}
              <ArrowForward />
            </Link>
          </div>
          <Mascot />
        </section>
        <section className="trail">
          <strong>★ {practiced}/41 bài hoàn thành</strong>
          <progress value={practiced} max="41" aria-label="Hành trình IPA" />
          {suggestion ? (
            <Link to={root + "/sound/" + suggestion.word}>
              Gợi ý · {groups[suggestion.index]} · {suggestion.word}
            </Link>
          ) : (
            "Em đã khám phá đủ 41 âm!"
          )}
        </section>
      </div>
      <div className="tiles">
        {modes.map(([path, title, subtitle, Icon]) => (
          <Link
            className="tile"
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
    </>
  );
}
export default function IpaLab() {
  const { pathname } = useLocation();
  const [audio] = useState(createAudio);
  const [query] = useSearchParams();
  const [data, setData] = useState(load);
  const latest = useRef(data);
  const [unavailable, setUnavailable] = useState(false);
  function persist(next: typeof data) {
    latest.current = next;
    setUnavailable(!save(next));
    setData(next);
  }
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    return audio.stop;
  }, [pathname, query, audio]);
  if (!/^\/hoc(?:\/ipa(?:\/.*)?)?\/?$/.test(pathname))
    return <Navigate to="/hoc/ipa" replace />;
  const { history, last } = data;
  const current = byWord(query.get("word") ?? last) ?? sounds[0];
  const record = (attempt: Attempt) =>
    persist({
      ...latest.current,
      last: attempt.word,
      history: [attempt, ...latest.current.history].slice(0, 500),
    });
  const activity = { history, record, sound: current };
  return (
    <LearningShell>
      <AudioScope.Provider value={audio}>
        <Journey.Provider
          value={{
            data,
            mark(step, word) {
              const data = latest.current;
              const list = data.steps[step];
              if (list.includes(word) && data.last === word) return;
              persist({
                ...data,
                last: word,
                steps: {
                  ...data.steps,
                  [step]: list.includes(word) ? list : [...list, word],
                },
              });
            },
            finish(game, n) {
              persist({ ...data, games: { ...data.games, [game]: n } });
            },
          }}
        >
          <main className="lab">
            <AudioNotice />
            {!["/hoc", "/hoc/ipa"].includes(pathname.replace(/\/$/, "")) && (
              <nav className="row">
                <Mascot />
                <Link to={root}>Luyện phát âm</Link>
                {pathname.includes("/sound/") && (
                  <Link to={root + "/chart"}>Bảng IPA</Link>
                )}
              </nav>
            )}
            {unavailable && (
              <p role="alert">Không lưu được tiến độ trên thiết bị này.</p>
            )}
            <Routes>
              <Route index element={<Home current={current} />} />
              <Route
                path="chart"
                element={
                  <>
                    <header className="chart-title">
                      <h1>Bảng âm IPA</h1>
                      <p>
                        Chạm vào loa để nghe từ. Chọn hình để khám phá cách đọc.
                      </p>
                    </header>
                    <Chart history={history} />
                  </>
                }
              />
              <Route path="sound/:slug" element={<Lesson key={pathname} />} />
              <Route path="practice" element={<Practice {...activity} />} />
              <Route
                path="review"
                element={<Navigate to={root + "/progress"} replace />}
              />
              <Route path="games" element={<Games />} />
              <Route
                path="listen"
                element={
                  <Navigate to={root + "/sound/" + current.word} replace />
                }
              />
              <Route
                path="progress"
                element={
                  <Progress history={history} reset={() => persist(empty())} />
                }
              />
              <Route
                path="*"
                element={
                  <p>
                    Không tìm thấy bài học.{" "}
                    <Link to={root}>Về trang phát âm</Link>
                  </p>
                }
              />
            </Routes>
            <p className="attribution">
              <a href="/ipa/credits.txt" target="_blank" rel="noreferrer">
                Bản đọc · Wikimedia Commons
              </a>
              <a href="/ipa/art/LICENSE.txt" target="_blank" rel="noreferrer">
                Hình · Microsoft Fluent Emoji
              </a>
            </p>
          </main>
        </Journey.Provider>
      </AudioScope.Provider>
    </LearningShell>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Mic, Stop } from "@mui/icons-material";
import type { SentenceScore } from "pronunciada";
import { createProvider } from "../ai/provider";
import { evaluate, percent } from "../ai/feedback";
import { mono16k } from "../audio/recorder";
import { prompts, display } from "../content/targets";
import { sounds, byPhone } from "../content/catalog";
import { Listen } from "../components/Visuals";
import { useRecorder } from "../hooks/useRecorder";
import type { Activity } from "../types";

const modes = ["Âm rời", "Từ", "Cụm từ", "Câu"];
export function Practice(props: Activity) {
  const [index, setIndex] = useState(1);
  const [, setQuery] = useSearchParams();
  return (
    <div className="studio">
      <h1>Phòng luyện nói</h1>
      <div className="row practice-modes">
        <select
          aria-label="Chọn âm"
          value={props.sound.word}
          onChange={(e) => setQuery({ word: e.target.value })}
        >
          {sounds.map((s) => (
            <option key={s.word} value={s.word}>
              /{s.ipa}/ · {s.word}
            </option>
          ))}
        </select>
        {modes.map((mode, i) => (
          <button
            key={mode}
            className={index === i ? "primary" : ""}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            {mode}
          </button>
        ))}
      </div>
      <Session key={index} {...props} index={index} />
    </div>
  );
}
function Session({
  sound: s,
  history,
  record,
  index,
}: Activity & { index: number }) {
  const target = prompts.get(s.word)?.[index - 1];
  const {
    canvas,
    clip,
    state,
    error: micError,
    seconds,
    start,
    stop,
  } = useRecorder();
  const player = useRef<HTMLAudioElement>(null);
  const provider = useRef<ReturnType<typeof createProvider> | null>(null);
  const alive = useRef(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<SentenceScore>();
  const [previous, setPrevious] = useState<number>();
  const mode = "Nói · " + modes[index];
  const summary = result && evaluate(result, s.ipa);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      provider.current?.release();
    };
  }, []);
  async function score() {
    if (!clip || !target || busy) return;
    setError("");
    setBusy("Đang chuẩn bị AI…");
    try {
      const samples = await mono16k(clip.blob);
      if (!alive.current) return;
      if (samples.length < 4800 || !samples.some((v) => Math.abs(v) > 0.012))
        return setError(
          "Bản thu quá ngắn hoặc quá nhỏ. Thử nói gần micro hơn.",
        );
      provider.current ??= createProvider();
      const scored = await provider.current.score(samples, target, setBusy);
      if (!alive.current) return;
      const info = evaluate(scored, s.ipa);
      if (!info)
        return setError("Chưa nghe rõ từ cần đọc. Hãy thử lại ở nơi yên tĩnh.");
      setPrevious(
        history.find((a) => a.word === s.word && a.mode === mode)?.total,
      );
      setResult(scored);
      if (info.focus !== undefined)
        record({
          word: s.word,
          at: Date.now(),
          mode,
          score: info.focus,
          total: info.total,
        });
    } catch {
      provider.current?.release();
      provider.current = null;
      if (alive.current)
        setError(
          "Không thể chấm trên thiết bị này. Kiểm tra mạng, bộ nhớ hoặc thử trình duyệt khác. Em vẫn có thể nghe lại.",
        );
    } finally {
      if (alive.current) setBusy("");
    }
  }
  function play(start: number, end: number) {
    const audio = player.current;
    if (!audio || !(end > start)) return;
    audio.currentTime = Math.max(0, start - 0.06);
    audio.ontimeupdate = () => {
      if (audio.currentTime > end + 0.08) {
        audio.pause();
        audio.ontimeupdate = null;
      }
    };
    void audio.play().catch(() => setError("Hãy nghe lại cả bản thu."));
  }
  return (
    <section className="panel">
      <small>
        ÂM /{s.ipa}/ · {s.meaning}
      </small>
      <h2 style={{ fontSize: "clamp(32px,6vw,52px)" }}>
        {target?.text ?? "/" + s.ipa + "/"}
      </h2>
      <p>{s.tip}</p>
      {!target && (
        <p>
          Nghe âm trong từ {s.word}, sau đó tự đọc âm rời. AI chưa đánh giá tin
          cậy âm riêng lẻ.
        </p>
      )}
      {state === "idle" && <Listen text={target?.text ?? s.word} />}
      <canvas
        hidden={state !== "live"}
        ref={canvas}
        width="640"
        height="100"
        aria-label="Sóng âm khi thu"
      />
      <div className="row">
        {state === "live" ? (
          <button className="primary record live" onClick={stop}>
            <Stop />
            Dừng · {seconds}s
          </button>
        ) : (
          <button
            className="primary record"
            disabled={!!busy || state === "asking"}
            onClick={() => {
              player.current?.pause();
              setResult(undefined);
              setError("");
              void start();
            }}
          >
            <Mic />
            {state === "asking"
              ? "Đang xin quyền…"
              : clip
                ? "Thu lại"
                : "Bắt đầu thu"}
          </button>
        )}
      </div>
      <p>
        Thu tối đa 15 giây. Bản thu chỉ ở trên thiết bị và được xóa khi rời bài.
      </p>
      {clip && state === "idle" && (
        <>
          <audio
            key={clip.src}
            controls
            ref={player}
            src={clip.src}
            aria-label="Nghe lại bản thu"
          />
          {target && !result && (
            <>
              <p>
                AI thử nghiệm · lần đầu tải khoảng 75 MB. Điểm từ đơn dùng mô
                hình chấm câu.
              </p>
              <button className="primary" disabled={!!busy} onClick={score}>
                {busy || "Chấm bằng AI"}
              </button>
            </>
          )}
        </>
      )}
      <div role="status">{micError || error}</div>
      {result && summary && (
        <div aria-live="polite">
          <div
            className="ring"
            style={{
              background:
                "conic-gradient(#7351ca " + summary.total + "%, #eee9fa 0)",
            }}
          >
            <b>{summary.total}</b>
          </div>
          <h2>Điểm tham khảo / 100</h2>
          {previous !== undefined && <p>Lượt trước {previous} / 100</p>}
          <p>{summary.advice}</p>
          <p>
            Chọn từ hoặc âm để nghe gần đúng đoạn đã thu. Màu cam gợi ý luyện
            thêm.
          </p>
          {result.words.map((w, i) => (
            <div className="row" key={i}>
              <button
                disabled={!!w.omitted || w.end <= w.start}
                onClick={() => play(w.start, w.end)}
              >
                {w.text} · {w.omitted ? "Chưa rõ" : percent(w.prob)}
              </button>
              {!w.omitted &&
                w.phones.map((p, j) => (
                  <button
                    disabled={p.end <= p.start}
                    className={p.prob < 0.75 ? "again" : "good"}
                    key={j}
                    onClick={() => play(p.start, p.end)}
                  >
                    /{display(p.ipa, w.text)}/ {percent(p.prob)}
                  </button>
                ))}
            </div>
          ))}
          {[
            ...new Set(
              result.words.flatMap((w) =>
                w.omitted
                  ? []
                  : w.phones
                      .filter((p) => p.prob < 0.75)
                      .map((p) => display(p.ipa, w.text)),
              ),
            ),
          ].map((ipa) => {
            const sound = byPhone(ipa);
            return (
              sound && (
                <p key={ipa}>
                  <Link to={"/hoc/ipa/sound/" + sound.word}>Ôn /{ipa}/</Link>{" "}
                  {sound.tip}
                </p>
              )
            );
          })}
        </div>
      )}
      <p>
        <small>
          Pronunciada · ZIPA, Zhu et al. (CC BY 4.0){" "}
          <a href="/ipa/pronunciada.txt" target="_blank" rel="noreferrer">
            Giấy phép
          </a>
        </small>
      </p>
    </section>
  );
}

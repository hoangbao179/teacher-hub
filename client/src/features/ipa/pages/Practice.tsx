import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Select, MenuItem } from "@mui/material";
import { Mic, Stop } from "@mui/icons-material";
import type { SentenceScore } from "pronunciada";
import { createProvider } from "../ai/provider";
import { evaluate, percent } from "../ai/feedback";
import { hasSignal, mono16k } from "../audio/recorder";
import { prompts, display } from "../content/targets";
import { sounds, byPhone } from "../content/catalog";
import { useJourney } from "../hooks/journey";
import { Listen, Speed } from "../components/Visuals";
import { useRecorder } from "../hooks/useRecorder";
import type { Activity } from "../types";

const modes = ["Âm rời", "Từ", "Cụm từ", "Câu"];
export function Practice(props: Activity) {
  const [provider] = useState(createProvider);
  useEffect(() => provider.release, [provider]);
  const [index, setIndex] = useState(1);
  const [, setQuery] = useSearchParams();
  return (
    <div className="studio">
      <h1>Phòng luyện nói</h1>
      <div className="row practice-modes">
        <Select
          size="small"
          inputProps={{ "aria-label": "Chọn âm" }}
          sx={{
            borderRadius: 4,
            bgcolor: "white",
            minHeight: 46,
            textAlign: "left",
            minWidth: 156,
          }}
          MenuProps={{
            slotProps: { paper: { sx: { maxHeight: 320, borderRadius: 3 } } },
          }}
          value={props.sound.word}
          onChange={(e) => setQuery({ word: e.target.value })}
        >
          {sounds.map((s) => (
            <MenuItem key={s.word} value={s.word}>
              /{s.ipa}/ · {s.word}
            </MenuItem>
          ))}
        </Select>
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
      <Session
        provider={provider}
        key={props.sound.word + index}
        {...props}
        index={index}
      />
    </div>
  );
}
function Session({
  provider,
  sound: s,
  history,
  record,
  index,
}: Activity & { provider: ReturnType<typeof createProvider>; index: number }) {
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
  const { mark } = useJourney();
  useEffect(() => {
    if (clip) mark("spoken", s.word);
  }, [clip, s, mark]);
  const generation = useRef(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<SentenceScore>();
  const [previous, setPrevious] = useState<number>();
  const mode = "Nói · " + modes[index];
  const summary = result && evaluate(result, s.ipa);
  useEffect(() => {
    return () => {
      generation.current = -1;
      provider.interrupt();
    };
  }, [provider]);
  async function score() {
    if (!clip || !target || busy) return;
    const id = ++generation.current;
    setError("");
    setBusy("Đang chuẩn bị AI…");
    try {
      const samples = await mono16k(clip.blob);
      if (generation.current !== id) return;
      if (!hasSignal(samples))
        return setError(
          "Bản thu quá ngắn hoặc quá nhỏ. Thử nói gần micro hơn.",
        );

      const scored = await provider.score(samples, target, setBusy);
      if (generation.current !== id) return;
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
      if (id !== generation.current) return;
      provider.release();
      if (generation.current === id)
        setError(
          "Không thể chấm trên thiết bị này. Kiểm tra mạng, bộ nhớ hoặc thử trình duyệt khác. Em vẫn có thể nghe lại.",
        );
    } finally {
      if (generation.current === id) setBusy("");
    }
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
      {state === "idle" && (
        <div className="row">
          <Listen text={target?.text ?? s.word} />
          <Speed />
        </div>
      )}
      <strong>
        {state === "live"
          ? "Micro đang thu…"
          : clip
            ? "Nghe lại rồi thử thêm lần nữa nhé!"
            : "Đến lượt em nói!"}
      </strong>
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
          <Listen
            text=""
            label="Nghe lại bản thu"
            clip={{ src: clip.src, start: 0, end: Infinity }}
          />
          {target && !result && (
            <>
              <p>
                AI thử nghiệm · điểm chỉ để tham khảo. Nếu chưa có bộ nhớ đệm,
                cần tải WASM khoảng 13 MB, mô hình 52 MB và dữ liệu tiếng Anh 10
                MB.
              </p>
              <button className="primary" disabled={!!busy} onClick={score}>
                {busy || "Chấm bằng AI"}
              </button>
              {busy && (
                <button
                  onClick={() => {
                    generation.current++;
                    provider.release();
                    setBusy("");
                  }}
                >
                  Hủy chấm
                </button>
              )}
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
                "conic-gradient(var(--studio-primary) " +
                (summary.focus ?? 0) +
                "%, var(--studio-blush) 0)",
            }}
          >
            <b>{summary.focus ?? "?"}</b>
          </div>
          <h2>Em đã thử sức với /{s.ipa}/!</h2>
          <p>Điểm âm tham khảo / 100 · Cả bài {summary.total}/100</p>
          {previous !== undefined && (
            <p>Lượt trước · cả bài {previous} / 100</p>
          )}
          <p>{summary.advice}</p>
          <details>
            <summary>Nghe từng đoạn và xem chi tiết</summary>
            <p>Chọn từ hoặc âm để nghe gần đúng đoạn đã thu.</p>
            {result.words.map((w, i) => (
              <div className="row" key={i}>
                {w.omitted || !(w.end > w.start) ? (
                  <span>{w.text} · Chưa rõ</span>
                ) : (
                  clip && (
                    <Listen
                      text=""
                      label={w.text + " · " + percent(w.prob)}
                      clip={{ src: clip.src, start: w.start, end: w.end }}
                    />
                  )
                )}
                {!w.omitted &&
                  w.phones.map((p, j) =>
                    p.omitted || !(p.end > p.start) ? (
                      <span key={j}>/{display(p.ipa, w.text)}/ · Chưa rõ</span>
                    ) : (
                      clip && (
                        <Listen
                          key={j}
                          text=""
                          label={
                            "/" +
                            display(p.ipa, w.text) +
                            "/ " +
                            percent(p.prob) +
                            (p.prob < 0.75 ? " · Thử lại" : "")
                          }
                          clip={{ src: clip.src, start: p.start, end: p.end }}
                        />
                      )
                    ),
                  )}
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
          </details>
        </div>
      )}
      <p>
        <Link to={"/hoc/ipa/sound/" + s.word}>Về bài học /{s.ipa}/</Link>
      </p>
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

import { Picture } from "./Picture";
import { useJourney } from "../hooks/journey";
import { Listen, Speed } from "./Visuals";
import { Link } from "react-router-dom";
import { groups, sounds } from "../content/catalog";

import { mastery } from "../storage/progress";
import type { Attempt } from "../types";
const root = "/hoc/ipa";
export function Chart({ history }: { history: Attempt[] }) {
  const {
    data: { steps },
  } = useJourney();
  return (
    <>
      <h2>Bảng âm Anh–Mỹ</h2>
      <p>Chọn ký hiệu để học. Bấm loa để nghe từ mẫu.</p>
      <Speed />
      {groups.map((name, i) => (
        <section key={name}>
          {(i === 0 || i === 3) && (
            <h2 className="chapter">{i === 0 ? "Nguyên âm" : "Phụ âm"}</h2>
          )}
          <h3>
            {i + 1}. {name} · ★{" "}
            {
              sounds.filter((s) => s.index === i && steps.done.includes(s.word))
                .length
            }
            /{sounds.filter((s) => s.index === i).length}
          </h3>
          <div className="grid">
            {sounds
              .filter((s) => s.index === i)
              .map((s) => {
                const score = mastery(history, s);
                return (
                  <article key={s.word} className={"sound tone" + (i % 4)}>
                    <Link to={root + "/sound/" + s.word}>
                      <Picture word={s.word} />
                      <strong>/{s.ipa}/</strong>
                      {s.word}
                      <small>
                        {score >= 0 && score < 80
                          ? "Cần ôn"
                          : steps.done.includes(s.word)
                            ? "★ Xong"
                            : score >= 0 || steps.spoken.includes(s.word)
                              ? "Đã nói"
                              : steps.seen.includes(s.word)
                                ? "Đã xem"
                                : steps.heard.includes(s.word)
                                  ? "Đã nghe"
                                  : "Mới"}
                      </small>
                    </Link>
                    <Listen compact text={s.word} label={"Nghe " + s.word} />
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </>
  );
}

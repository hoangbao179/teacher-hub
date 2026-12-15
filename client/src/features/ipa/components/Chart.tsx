import { Headphones } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { groups, sounds } from "../content/catalog";
import { speak } from "../audio/play";
import { mastery } from "../storage/progress";
import type { Attempt } from "../types";
const root = "/hoc/ipa";
export function Chart({ history }: { history: Attempt[] }) {
  return (
    <>
      <h2>Bảng âm Anh–Mỹ</h2>
      <p>Chọn ký hiệu để học. Bấm tai nghe để nghe từ mẫu.</p>
      {groups.map((name, i) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className="grid">
            {sounds
              .filter((s) => s.index === i)
              .map((s) => {
                const score = mastery(history, s);
                return (
                  <article key={s.word} className={"sound tone" + (i % 4)}>
                    <Link to={root + "/sound/" + s.word}>
                      <strong>/{s.ipa}/</strong>
                      {s.word}
                      <small>{score < 0 ? "Chưa luyện" : score + "%"}</small>
                    </Link>
                    <button
                      aria-label={"Nghe " + s.word}
                      onClick={() => speak(s.word)}
                    >
                      <Headphones />
                    </button>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </>
  );
}
